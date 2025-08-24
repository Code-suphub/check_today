export interface UserProfile {
  id?: string;
  avatar?: string;
  height: number; // cm
  weight: number; // kg
  age: number;
  gender: 'male' | 'female';
  activityLevel: 'light' | 'moderate' | 'heavy' | 'extreme';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface HealthMetrics {
  bmr: number; // 基础代谢率
  tdee: number; // 总消耗
  bmi: number;
  bodyFatRate?: number;
  waterPercentage?: number;
  idealWeight: number;
  leanBodyMass?: number;
  muscleRate?: number;
  metabolicAge?: number;
  bodyAge?: number;
  visceralFatLevel?: number;
}

export interface DailyRecord {
  id?: string;
  date: string;
  foods: FoodRecord[];
  exercises: ExerciseRecord[];
  waterIntake: number; // ml
  weight?: number; // kg
  totalCalories: number;
  totalExerciseCalories: number;
  createdAt?: Date;
}

export interface FoodRecord {
  id: string;
  name: string;
  category: string;
  amount: number; // g
  calories: number;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export interface ExerciseRecord {
  id: string;
  name: string;
  category: string;
  duration: number; // minutes
  calories: number;
  details?: {
    distance?: number;
    weight?: number;
    reps?: number;
    style?: string;
  };
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  cover: string;
  likes: number;
  favorites: number;
  isLiked: boolean;
  isFavorited: boolean;
  publishDate: string;
}

export type TabType = 'profile' | 'daily' | 'report' | 'knowledge' | 'settings';