import type { IconName } from '../ui/Icon';

export type TabKey = 'dashboard' | 'subjects' | 'homework' | 'schedule' | 'settings';

export const TABS: { key: TabKey; label: string; shortLabel: string; icon: IconName }[] = [
  { key: 'dashboard', label: 'Главная', shortLabel: 'Главная', icon: 'home' },
  { key: 'subjects', label: 'Предметы', shortLabel: 'Предметы', icon: 'subjects' },
  { key: 'homework', label: 'Домашние задания', shortLabel: 'ДЗ', icon: 'homework' },
  { key: 'schedule', label: 'Расписание', shortLabel: 'Расписание', icon: 'schedule' },
  { key: 'settings', label: 'Настройки', shortLabel: 'Настройки', icon: 'settings' },
];
