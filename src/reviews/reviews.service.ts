import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  /** GET /reviews → [{ name, dist, stars, time, text, avatar }] */
  async getReviews() {
    const reviews = await this.prisma.review.findMany({
      where: { published: true },
      orderBy: { sortOrder: 'asc' },
    });
    return reviews.map((r) => ({
      name: r.name,
      dist: r.dist,
      stars: r.stars,
      time: r.timeLabel,
      text: r.text,
      avatar: r.avatar,
    }));
  }
}
