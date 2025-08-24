import { FoodRecord, ExerciseRecord, KnowledgeArticle } from '../types';

export const FOOD_CATEGORIES = [
  '全部', '谷物主食', '肉类', '蔬菜', '水果', '奶制品', '坚果', '饮料', '零食'
];

export const EXERCISE_CATEGORIES = [
  '全部', '有氧运动', '力量训练', '球类运动', '水上运动', '瑜伽普拉提', '其他'
];

export const MOCK_FOODS = [
  { id: '1', name: '白米饭', category: '谷物主食', calories: 116, unit: '100g' },
  { id: '2', name: '鸡胸肉', category: '肉类', calories: 165, unit: '100g' },
  { id: '3', name: '西兰花', category: '蔬菜', calories: 34, unit: '100g' },
  { id: '4', name: '苹果', category: '水果', calories: 52, unit: '100g' },
  { id: '5', name: '牛奶', category: '奶制品', calories: 54, unit: '100ml' },
  { id: '6', name: '杏仁', category: '坚果', calories: 579, unit: '100g' },
  { id: '7', name: '全麦面包', category: '谷物主食', calories: 247, unit: '100g' },
  { id: '8', name: '鸡蛋', category: '肉类', calories: 155, unit: '100g' },
  { id: '9', name: '菠菜', category: '蔬菜', calories: 23, unit: '100g' },
  { id: '10', name: '香蕉', category: '水果', calories: 89, unit: '100g' }
];

export const MOCK_EXERCISES = [
  { id: '1', name: '跑步', category: '有氧运动', calories: 10, unit: '分钟' },
  { id: '2', name: '游泳', category: '水上运动', calories: 12, unit: '分钟' },
  { id: '3', name: '深蹲', category: '力量训练', calories: 8, unit: '分钟' },
  { id: '4', name: '俯卧撑', category: '力量训练', calories: 7, unit: '分钟' },
  { id: '5', name: '瑜伽', category: '瑜伽普拉提', calories: 3, unit: '分钟' },
  { id: '6', name: '篮球', category: '球类运动', calories: 9, unit: '分钟' },
  { id: '7', name: '骑行', category: '有氧运动', calories: 8, unit: '分钟' },
  { id: '8', name: '举重', category: '力量训练', calories: 6, unit: '分钟' }
];

export const MOCK_ARTICLES: KnowledgeArticle[] = [
  {
    id: '1',
    title: '科学减脂：基础代谢率的重要性',
    category: '减脂',
    cover: 'https://images.pexels.com/photos/4753986/pexels-photo-4753986.jpeg?auto=compress&cs=tinysrgb&w=300',
    likes: 245,
    favorites: 89,
    isLiked: false,
    isFavorited: false,
    publishDate: '2024-01-15'
  },
  {
    id: '2',
    title: '力量训练初学者指南',
    category: '运动',
    cover: 'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=300',
    likes: 189,
    favorites: 67,
    isLiked: true,
    isFavorited: false,
    publishDate: '2024-01-12'
  },
  {
    id: '3',
    title: '蛋白质摄入的最佳时机',
    category: '饮食',
    cover: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=300',
    likes: 312,
    favorites: 123,
    isLiked: false,
    isFavorited: true,
    publishDate: '2024-01-10'
  },
  {
    id: '4',
    title: '如何制定个人健身计划',
    category: '运动',
    cover: 'https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=300',
    likes: 267,
    favorites: 95,
    isLiked: true,
    isFavorited: true,
    publishDate: '2024-01-08'
  }
];