import { IsArray, IsObject, IsString, Length } from 'class-validator';

export class LayoutDocumentDto {
  @IsString()
  @Length(1, 64)
  base_version!: string;

  @IsObject()
  room!: Record<string, unknown>;

  @IsArray()
  @IsObject({ each: true })
  items!: Record<string, unknown>[];
}

export class SaveDraftDto extends LayoutDocumentDto {}

export class PublishLayoutDto extends LayoutDocumentDto {}
