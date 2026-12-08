import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  UploadedFile,
  UseInterceptors,
  Query,
} from '@nestjs/common';
import { StageService } from './stage.service';
import { CreateStageDto } from './dto/create-stage.dto';
import { PageRequestDto } from './dto/page-request.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('stage')
export class StageController {
  constructor(private readonly stageService: StageService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 }, // 포스터 이미지는 최대 10MB
    }),
  )
  create(
    @UploadedFile() file: Express.Multer.File,
    @Body() createStageDto: CreateStageDto,
  ) {
    return this.stageService.create(createStageDto, file);
  }

  @Get()
  findAll(@Query() query: PageRequestDto) {
    return this.stageService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.stageService.findOne(id);
  }
}
