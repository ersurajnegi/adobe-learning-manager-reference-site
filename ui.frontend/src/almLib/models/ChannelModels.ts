export interface EVCChannel {
  id: string;
  name: string;
  description: string;
  boardId: number | null;
  isSubscribed: boolean;
  enabled: boolean;
  state: string;
  recordingCount: number;
  paletteIndex: number;
  colorBase: string;
  summaryLabel: string;
  newCount: number;
  deletedCount: number;
  recordings: EVCRecording[];
  newRecordings: EVCRecording[];
  deletedRecordings: EVCRecording[];
  isPseudo?: boolean;
}

export interface EVCRecording {
  id: string;
  title: string;
  speaker: string;
  date: string;
  tag: string;
  duration: string;
  url: string;
  sourceKey: string;
  postId: string;
  recordingId: string | null;
  status: 'ACTIVE' | 'DELETED';
  isDeleted: boolean;
  isNew: boolean;
  publishedDateMs: number | null;
  createdDateMs: number | null;
  activityType: string;
  channelId: number;
  channelName: string;
  boardId: number | null;
  thumbUrl: string;
  color: string;
  titleBg: string;
  titleText: string;
  dateTxt: string;
  badgeColor: string;
  speakerInitials: string;
}
