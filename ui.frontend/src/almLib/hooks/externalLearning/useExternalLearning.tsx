import { useState } from 'react';

const MOCK_SUBMISSIONS = [
  {
    id: '7',
    type: 'externalLearning',
    attributes: {
      createdAt: '2025-05-02T00:00:00.000Z',
      creationSource: 'LEARNER',
      fields: [
        { id: 'title', label: 'text.externallearning.title', type: 'TEXT', value: 'Leadership Essentials Workshop' },
        { id: 'duration', label: 'text.externallearning.duration', type: 'TEXT', value: '16 hours' },
        { id: 'description_notes', label: 'text.externallearning.description.notes', type: 'TEXT', value: 'Two-day in-person workshop' },
        { id: 'date', label: 'text.externallearning.date', type: 'TIMESTAMP', value: '{"start_date":"2026-04-14T09:00:00Z","end_date":"2026-04-15T17:00:00Z"}' },
        { id: 'score', label: 'text.externallearning.score', type: 'NUMBER', value: '{"max_score":100,"achieved_score":88}' },
        { id: 'category-001', label: 'Category', type: 'DROPDOWN', value: 'leadership' },
        { id: 'is-certified-001', label: 'Is Certified', type: 'CHECKBOX', value: 'True' },
      ],
      modifiedAt: '2025-05-02T00:00:00.000Z',
      status: 'PENDING',
      submissionUrl: 'http://cdn.example.com/protected/9238/48722879/leadership-cert.pdf',
    },
  },
  {
    id: '6',
    type: 'externalLearning',
    attributes: {
      createdAt: '2025-05-01T00:00:00.000Z',
      creationSource: 'LEARNER',
      fields: [
        { id: 'title', label: 'text.externallearning.title', type: 'TEXT', value: 'AWS Cloud Practitioner Certification' },
        { id: 'duration', label: 'text.externallearning.duration', type: 'TEXT', value: '8 hours' },
      ],
      modifiedAt: '2025-05-01T00:00:00.000Z',
      status: 'APPROVED',
      submissionUrl: 'http://cdn.example.com/protected/9238/48722879/aws-cert.pdf',
    },
  },
  {
    id: '5',
    type: 'externalLearning',
    attributes: {
      createdAt: '2025-04-20T00:00:00.000Z',
      creationSource: 'LEARNER',
      fields: [
        { id: 'title', label: 'text.externallearning.title', type: 'TEXT', value: 'Design Thinking Bootcamp' },
      ],
      modifiedAt: '2025-04-20T00:00:00.000Z',
      status: 'REJECTED',
      submissionUrl: '',
    },
  },
];

export const useExternalLearning = () => {
  // TODO: Replace mock data with real API call once the endpoint is available
  const [submissions] = useState<any[]>(MOCK_SUBMISSIONS);
  const [isLoading] = useState(false);
  const [errorCode] = useState('');

  return { submissions, isLoading, errorCode };
};
