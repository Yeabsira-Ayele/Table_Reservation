import { IsIn, IsOptional, IsString } from 'class-validator';

export const REPORT_PRESETS = ['today', 'week', 'month', 'custom'] as const;
export type ReportPreset = (typeof REPORT_PRESETS)[number];

export class ReportsQueryDto {
  @IsOptional()
  @IsIn(REPORT_PRESETS)
  preset?: ReportPreset;

  @IsOptional()
  @IsString()
  from?: string;

  @IsOptional()
  @IsString()
  to?: string;
}
