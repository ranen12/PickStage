import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import 'multer';
import { logger } from 'src/config/logger';
import { parseStageDate } from 'src/config/formatDate';
import { PrismaService } from 'src/prisma/prisma.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { CreateStageDto } from './dto/create-stage.dto';
import { PageRequestDto } from './dto/page-request.dto';

@Injectable()
export class StageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  /**
   * 공연 등록
   * @param createStageDto
   * @param file
   * @returns
   */
  async create(dto: CreateStageDto, file: Express.Multer.File) {
    logger.info(`stageService create started.`);

    if (!file) {
      throw new BadRequestException('대표 이미지를 선택해 주세요');
    }

    // 업로드 전에 입력값을 먼저 검증해서, 실패할 요청으로 이미지가 올라가지 않게 한다.
    const startDate = parseStageDate(dto.startDate);
    const endDate = parseStageDate(dto.endDate);

    if (endDate < startDate) {
      throw new BadRequestException('종료일은 시작일보다 빠를 수 없습니다.');
    }

    const posterUrl = await this.uploadImage(file);

    const stage = await this.prisma.stage.create({
      data: {
        title: dto.title,
        category: dto.category,
        startDate,
        endDate,
        price: Number(dto.price),
        runningTime: Number(dto.runningTime),
        rating: dto.rating,
        description: dto.description,
        posterUrl,
      },
    });

    logger.info(`stageService create ended.`);
    return stage;
  }

  /**
   * 공연 리스트
   * @returns
   */
  async findAll(query: PageRequestDto) {
    logger.info(`stageService findAll started.`);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const where: Prisma.StageWhereInput = {
      ...(query.category?.length ? { category: { in: query.category } } : {}),
      ...(query.rating ? { rating: query.rating } : {}),
      ...(query.scheduleStatus === 'missing'
        ? { schedules: { none: {} } }
        : {}),
      ...(query.scheduleStatus === 'registered'
        ? { schedules: { some: {} } }
        : {}),
    };

    const orderBy: Prisma.StageOrderByWithRelationInput =
      query.sort === 'name' ? { title: 'asc' } : { createdAt: 'desc' };

    const [data, total] = await Promise.all([
      this.prisma.stage.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: { schedules: true },
          },
        },
      }),
      this.prisma.stage.count({ where }),
    ]);

    logger.info(`stageService findAll ended.`);
    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * 공연 상세 내용 찾기
   * @param id
   * @returns
   */
  async findOne(id: number) {
    logger.info(`stageService findOne started. id: ${id}`);

    const result = await this.prisma.stage.findUnique({
      where: { id },
      include: { schedules: true },
    });

    if (!result) throw new NotFoundException(`해당 공연을 찾을 수 없습니다`);

    logger.info(`stageService findOne ended. id: ${id}`);
    return result;
  }

  /**
   * 이미지파일 업로드
   * @param file
   */
  async uploadImage(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('업로드할 파일이 없습니다.');
    }

    logger.info(
      `stageService uploadImage started. fileName: ${file.originalname}`,
    );

    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('이미지 파일만 업로드할 수 있어요.');
    }

    // Cloudinary 설정은 CloudinaryService가 생성될 때 한 번 한다.
    const result = await this.cloudinaryService.uploadBuffer(
      file.buffer,
      'stages',
    );

    logger.info(`stageService uploadImage ended.`);
    return result.secure_url;
  }
}
