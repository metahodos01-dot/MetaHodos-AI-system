export interface SliceData {
  id: string;
  title: string;
  subtitle: string;
  concept: string;
  color: string;
  iconName: string;
  startAngle: number;
  endAngle: number;
}

export interface GeneratedContent {
  theory: string;
  example: string;
  imageUrl?: string;
}
