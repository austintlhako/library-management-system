import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

function parseDateTime(dateStr: string, timeStr: string): Date {
  // Support both ISO datetime strings (e.g. 2026-12-12T10:00:00Z) and HH:mm strings
  if (timeStr.includes('T') || timeStr.includes('-')) {
    const parsed = new Date(timeStr);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException(`Invalid time value: "${timeStr}"`);
    }
    return parsed;
  }

  const normalizedDate = dateStr.includes('T')
    ? dateStr.split('T')[0]
    : dateStr;
  const normalizedTime = /^\d{2}:\d{2}$/.test(timeStr)
    ? `${timeStr}:00`
    : timeStr;

  const combined = new Date(`${normalizedDate}T${normalizedTime}`);
  if (Number.isNaN(combined.getTime())) {
    throw new BadRequestException(
      `Invalid date/time combination: "${dateStr}" "${timeStr}"`,
    );
  }
  return combined;
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findSpaces() {
    return this.prisma.space.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async create(userId: string, dto: CreateBookingDto) {
    const bookingDate = new Date(
      dto.date.includes('T') ? dto.date : `${dto.date}T00:00:00`,
    );
    if (Number.isNaN(bookingDate.getTime())) {
      throw new BadRequestException(`Invalid date: "${dto.date}"`);
    }

    const startDateTime = parseDateTime(dto.date, dto.startTime);
    const endDateTime = parseDateTime(dto.date, dto.endTime);

    if (endDateTime <= startDateTime) {
      throw new BadRequestException('endTime must be after startTime');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException(`Space with ID "${dto.spaceId}" not found`);
    }

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: BookingStatus.CONFIRMED,
        AND: [
          { startTime: { lt: endDateTime } },
          { endTime: { gt: startDateTime } },
        ],
      },
    });

    if (conflict) {
      throw new ConflictException(
        'This space is already booked for the requested time slot',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: bookingDate,
        startTime: startDateTime,
        endTime: endDateTime,
        status: BookingStatus.CONFIRMED,
        notes: dto.notes,
      },
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async findMine(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: {
        space: true,
      },
    });
  }

  async cancel(id: string, userId: string, userRole: Role) {
    const existing = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Booking with ID "${id}" not found`);
    }

    if (existing.userId !== userId && userRole !== Role.LIBRARIAN) {
      throw new ForbiddenException(
        'You do not have permission to cancel this booking',
      );
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: {
        space: true,
      },
    });
  }
}
