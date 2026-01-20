/**
 * Unit tests for useTrainingPageHelper.ts
 * Pure utility function for finding enrolled instance
 */

import { findPrimaryEnrolledInstance } from '../../../hooks/catalog/useTrainingPageHelper';
import { PrimeLearningObject } from '../../../models/PrimeModels';
import { COURSE } from '../../../utils/constants';

describe('useTrainingPageHelper', () => {
  describe('findPrimaryEnrolledInstance', () => {
    it('should return empty string if no subLOs', () => {
      const training = { id: 'training-1' } as PrimeLearningObject;
      const result = findPrimaryEnrolledInstance(training, 'course-1');
      expect(result).toBe('');
    });

    it('should return empty string if subLOs is undefined', () => {
      const training = { id: 'training-1', subLOs: undefined } as PrimeLearningObject;
      const result = findPrimaryEnrolledInstance(training, 'course-1');
      expect(result).toBe('');
    });

    it('should find instance ID for matching course', () => {
      const training = {
        id: 'training-1',
        subLOs: [
          {
            id: 'course:123',
            loType: COURSE,
            enrollment: {
              loInstance: { id: 'instance-456' },
            } as any,
          } as any,
        ],
      } as PrimeLearningObject;

      const result = findPrimaryEnrolledInstance(training, 'course:123');
      expect(result).toBe('instance-456');
    });

    it('should return empty string if course not found', () => {
      const training = {
        id: 'training-1',
        subLOs: [
          {
            id: 'course:123',
            loType: COURSE,
            enrollment: {
              loInstance: { id: 'instance-456' },
            } as any,
          } as any,
        ],
      } as PrimeLearningObject;

      const result = findPrimaryEnrolledInstance(training, 'course:999');
      expect(result).toBe('');
    });

    it('should recursively search nested subLOs for non-course types', () => {
      const training = {
        id: 'training-1',
        subLOs: [
          {
            id: 'lp:1',
            loType: 'learningProgram',
            subLOs: [
              {
                id: 'course:123',
                loType: COURSE,
                enrollment: {
                  loInstance: { id: 'instance-nested' },
                } as any,
              } as any,
            ],
          } as any,
        ],
      } as PrimeLearningObject;

      const result = findPrimaryEnrolledInstance(training, 'course:123');
      expect(result).toBe('instance-nested');
    });

    it('should search multiple subLOs', () => {
      const training = {
        id: 'training-1',
        subLOs: [
          {
            id: 'course:111',
            loType: COURSE,
            enrollment: {
              loInstance: { id: 'instance-111' },
            } as any,
          } as any,
          {
            id: 'course:222',
            loType: COURSE,
            enrollment: {
              loInstance: { id: 'instance-222' },
            } as any,
          } as any,
        ],
      } as PrimeLearningObject;

      const result = findPrimaryEnrolledInstance(training, 'course:222');
      expect(result).toBe('instance-222');
    });

    it('should handle deeply nested structure', () => {
      const training = {
        id: 'training-1',
        subLOs: [
          {
            id: 'lp:1',
            loType: 'learningProgram',
            subLOs: [
              {
                id: 'lp:2',
                loType: 'learningProgram',
                subLOs: [
                  {
                    id: 'course:deep',
                    loType: COURSE,
                    enrollment: {
                      loInstance: { id: 'instance-deep' },
                    } as any,
                  } as any,
                ],
              } as any,
            ],
          } as any,
        ],
      } as PrimeLearningObject;

      const result = findPrimaryEnrolledInstance(training, 'course:deep');
      expect(result).toBe('instance-deep');
    });

    it('should return first matching instance if multiple paths exist', () => {
      const training = {
        id: 'training-1',
        subLOs: [
          {
            id: 'course:123',
            loType: COURSE,
            enrollment: {
              loInstance: { id: 'instance-first' },
            } as any,
          } as any,
          {
            id: 'lp:1',
            loType: 'learningProgram',
            subLOs: [
              {
                id: 'course:123',
                loType: COURSE,
                enrollment: {
                  loInstance: { id: 'instance-second' },
                } as any,
              } as any,
            ],
          } as any,
        ],
      } as PrimeLearningObject;

      const result = findPrimaryEnrolledInstance(training, 'course:123');
      expect(result).toBe('instance-first');
    });
  });
});

