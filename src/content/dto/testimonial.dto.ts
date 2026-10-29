import { IsBoolean, IsOptional, IsString, Length } from 'class-validator';
import { ImageUrl, OptionalName, RequiredName, SortOrder, WhenPresent } from './common.js';

export class CreateTestimonialDto {
  @RequiredName(100)
  customer_name: string;

  @IsString() @Length(1, 2000)
  description: string;

  @ImageUrl()
  photo_url?: string | null;

  @IsOptional() @IsBoolean()
  is_published?: boolean;

  @SortOrder()
  sort_order?: number;
}

export class UpdateTestimonialDto {
  @OptionalName(100)
  customer_name?: string;

  @WhenPresent() @IsString() @Length(1, 2000)
  description?: string;

  @ImageUrl()
  photo_url?: string | null;

  @WhenPresent() @IsBoolean()
  is_published?: boolean;

  @SortOrder()
  sort_order?: number;
}

export class TestimonialPublishDto {
  @IsBoolean()
  is_published: boolean;
}
