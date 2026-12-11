import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';
import { calculateFine } from './fine-calculator';

const DEFAULT_LOAN_DAYS = 14;
const DEFAULT_FINE_RATE_PER_DAY = 1.5;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const rawIds =
      dto.bookIds && dto.bookIds.length > 0
        ? dto.bookIds
        : dto.bookId
          ? [dto.bookId]
          : [];

    const uniqueBookIds = [...new Set(rawIds.filter(Boolean))];

    if (uniqueBookIds.length === 0) {
      throw new BadRequestException(
        'At least one bookId or bookIds entry is required',
      );
    }

    const books = await this.prisma.book.findMany({
      where: { id: { in: uniqueBookIds } },
    });

    if (books.length !== uniqueBookIds.length) {
      const foundIds = new Set(books.map((b) => b.id));
      const missingIds = uniqueBookIds.filter((id) => !foundIds.has(id));
      throw new NotFoundException(
        `Books not found for IDs: ${missingIds.join(', ')}`,
      );
    }

    const defaultDueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);

    const createdRequests = await this.prisma.$transaction(
      uniqueBookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            status: BorrowStatus.PENDING,
            dueDate: defaultDueDate,
            notes: dto.notes,
          },
          include: {
            book: { include: { genre: true } },
            user: {
              select: { id: true, name: true, email: true, role: true },
            },
          },
        }),
      ),
    );

    return dto.bookIds ? createdRequests : createdRequests[0];
  }

  async findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        book: { include: { genre: true } },
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async findMine(userId: string) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        book: { include: { genre: true } },
      },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestStatusDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`BorrowRequest with ID "${id}" not found`);
    }

    let dueDate = existing.dueDate;
    if (dto.dueDate) {
      dueDate = new Date(dto.dueDate);
    } else if (dto.status === BorrowStatus.APPROVED && !dueDate) {
      dueDate = new Date(Date.now() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000);
    }

    let returnDate = existing.returnDate;
    let fineAmount = existing.fineAmount;

    if (dto.status === BorrowStatus.RETURNED) {
      returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      fineAmount = dueDate
        ? calculateFine(
            dueDate,
            returnDate,
            dto.ratePerDay ?? DEFAULT_FINE_RATE_PER_DAY,
          )
        : 0;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        dueDate,
        returnDate,
        fineAmount,
      },
      include: {
        book: { include: { genre: true } },
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }
}
