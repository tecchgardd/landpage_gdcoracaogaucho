'use client';

import { MediaField, type MediaFieldProps } from '@/app/_shared/components/media/MediaField';

export function ImageField(props: Omit<MediaFieldProps, 'kind'>) { return <MediaField {...props} kind="image" />; }
