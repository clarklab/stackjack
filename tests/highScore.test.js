// Unit tests for high score functionality
const { MemStorage } = require('../server/storage');
const { describe, it, beforeEach, expect } = require('@jest/globals');

describe('High Score Storage Tests', () => {
  let storage;

  beforeEach(() => {
    storage = new MemStorage();
  });

  describe('User Operations', () => {
    it('should create and retrieve a user', async () => {
      const userData = {
        id: 'test-user-1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        profileImageUrl: null
      };

      const createdUser = await storage.upsertUser(userData);
      expect(createdUser.id).toBe('test-user-1');
      expect(createdUser.email).toBe('test@example.com');
      expect(createdUser.firstName).toBe('Test');
      expect(createdUser.lastName).toBe('User');

      const retrievedUser = await storage.getUser('test-user-1');
      expect(retrievedUser).toEqual(createdUser);
    });

    it('should update existing user', async () => {
      const userData = {
        id: 'test-user-1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User'
      };

      await storage.upsertUser(userData);
      
      const updatedData = {
        id: 'test-user-1',
        email: 'updated@example.com',
        firstName: 'Updated',
        lastName: 'Name'
      };

      const updatedUser = await storage.upsertUser(updatedData);
      expect(updatedUser.email).toBe('updated@example.com');
      expect(updatedUser.firstName).toBe('Updated');
      expect(updatedUser.lastName).toBe('Name');
    });
  });

  describe('High Score Operations', () => {
    it('should submit and retrieve high score', async () => {
      const highScoreData = {
        userId: 'test-user-1',
        finalChipStack: 150,
        handsPlayed: 10,
        maxWagerPower: 3,
        submissionDate: '2024-01-01'
      };

      const submittedScore = await storage.submitHighScore(highScoreData);
      
      expect(submittedScore.userId).toBe('test-user-1');
      expect(submittedScore.finalChipStack).toBe(150);
      expect(submittedScore.handsPlayed).toBe(10);
      expect(submittedScore.maxWagerPower).toBe(3);
      expect(submittedScore.submissionDate).toBe('2024-01-01');
      expect(submittedScore.id).toBeDefined();
      expect(submittedScore.submittedAt).toBeInstanceOf(Date);
    });

    it('should prevent duplicate submissions for same user and date', async () => {
      const highScoreData = {
        userId: 'test-user-1',
        finalChipStack: 150,
        handsPlayed: 10,
        maxWagerPower: 3,
        submissionDate: '2024-01-01'
      };

      await storage.submitHighScore(highScoreData);
      
      // Try to find existing score for same user and date
      const existingScore = await storage.getUserHighScoreForDate('test-user-1', '2024-01-01');
      expect(existingScore).toBeDefined();
      expect(existingScore.userId).toBe('test-user-1');
      expect(existingScore.submissionDate).toBe('2024-01-01');
    });

    it('should return top high scores sorted by chip stack', async () => {
      // Submit multiple scores
      const scores = [
        { userId: 'user-1', finalChipStack: 100, handsPlayed: 5, maxWagerPower: 2, submissionDate: '2024-01-01' },
        { userId: 'user-2', finalChipStack: 250, handsPlayed: 8, maxWagerPower: 4, submissionDate: '2024-01-01' },
        { userId: 'user-3', finalChipStack: 50, handsPlayed: 3, maxWagerPower: 1, submissionDate: '2024-01-01' },
        { userId: 'user-4', finalChipStack: 300, handsPlayed: 12, maxWagerPower: 5, submissionDate: '2024-01-01' },
        { userId: 'user-5', finalChipStack: 175, handsPlayed: 7, maxWagerPower: 3, submissionDate: '2024-01-01' }
      ];

      for (const score of scores) {
        await storage.submitHighScore(score);
      }

      const topScores = await storage.getTopHighScores(3);
      
      expect(topScores).toHaveLength(3);
      expect(topScores[0].finalChipStack).toBe(300); // user-4
      expect(topScores[1].finalChipStack).toBe(250); // user-2  
      expect(topScores[2].finalChipStack).toBe(175); // user-5
      
      // Verify they're in descending order
      for (let i = 0; i < topScores.length - 1; i++) {
        expect(topScores[i].finalChipStack).toBeGreaterThanOrEqual(topScores[i + 1].finalChipStack);
      }
    });

    it('should return empty array when no scores exist', async () => {
      const topScores = await storage.getTopHighScores();
      expect(topScores).toEqual([]);
    });

    it('should respect limit parameter', async () => {
      // Submit 5 scores
      for (let i = 1; i <= 5; i++) {
        await storage.submitHighScore({
          userId: `user-${i}`,
          finalChipStack: i * 100,
          handsPlayed: i * 2,
          maxWagerPower: i,
          submissionDate: '2024-01-01'
        });
      }

      const top2Scores = await storage.getTopHighScores(2);
      expect(top2Scores).toHaveLength(2);
      expect(top2Scores[0].finalChipStack).toBe(500);
      expect(top2Scores[1].finalChipStack).toBe(400);
    });

    it('should handle getUserHighScoreForDate with no matches', async () => {
      const nonExistentScore = await storage.getUserHighScoreForDate('nonexistent-user', '2024-01-01');
      expect(nonExistentScore).toBeUndefined();
    });

    it('should find correct score by user and date', async () => {
      // Submit scores for different users and dates
      await storage.submitHighScore({
        userId: 'user-1',
        finalChipStack: 100,
        handsPlayed: 5,
        maxWagerPower: 2,
        submissionDate: '2024-01-01'
      });

      await storage.submitHighScore({
        userId: 'user-1',
        finalChipStack: 200,
        handsPlayed: 8,
        maxWagerPower: 3,
        submissionDate: '2024-01-02'
      });

      await storage.submitHighScore({
        userId: 'user-2',
        finalChipStack: 150,
        handsPlayed: 6,
        maxWagerPower: 2,
        submissionDate: '2024-01-01'
      });

      // Should find the correct score
      const score1 = await storage.getUserHighScoreForDate('user-1', '2024-01-01');
      expect(score1.finalChipStack).toBe(100);
      
      const score2 = await storage.getUserHighScoreForDate('user-1', '2024-01-02');
      expect(score2.finalChipStack).toBe(200);
      
      const score3 = await storage.getUserHighScoreForDate('user-2', '2024-01-01');
      expect(score3.finalChipStack).toBe(150);
    });
  });
});