// Simple test script to verify high score functionality
import { MemStorage } from './storage.js';

async function runTests() {
  console.log('🧪 Testing High Score Storage Functionality');
  console.log('==========================================');
  
  const storage = new MemStorage();
  let allTestsPassed = true;

  // Test 1: Submit a high score
  console.log('\n1. Testing high score submission...');
  try {
    const scoreData = {
      userId: 'test-user-123',
      finalChipStack: 250,
      handsPlayed: 15,
      maxWagerPower: 4,
      submissionDate: '2024-09-21'
    };

    const submittedScore = await storage.submitHighScore(scoreData);
    console.log('✅ Score submitted successfully:', {
      id: submittedScore.id,
      userId: submittedScore.userId,
      finalChipStack: submittedScore.finalChipStack,
      handsPlayed: submittedScore.handsPlayed,
      maxWagerPower: submittedScore.maxWagerPower,
      submissionDate: submittedScore.submissionDate,
      submittedAt: submittedScore.submittedAt
    });
  } catch (error) {
    console.log('❌ Failed to submit score:', error.message);
    allTestsPassed = false;
  }

  // Test 2: Check for duplicate submission detection
  console.log('\n2. Testing duplicate submission detection...');
  try {
    const existingScore = await storage.getUserHighScoreForDate('test-user-123', '2024-09-21');
    if (existingScore) {
      console.log('✅ Found existing score for user and date:', {
        finalChipStack: existingScore.finalChipStack,
        submissionDate: existingScore.submissionDate
      });
    } else {
      console.log('❌ Should have found existing score but didn\'t');
      allTestsPassed = false;
    }
  } catch (error) {
    console.log('❌ Failed to check for existing score:', error.message);
    allTestsPassed = false;
  }

  // Test 3: Submit multiple scores and test leaderboard
  console.log('\n3. Testing leaderboard sorting...');
  try {
    const testScores = [
      { userId: 'user-a', finalChipStack: 100, handsPlayed: 8, maxWagerPower: 2, submissionDate: '2024-09-21' },
      { userId: 'user-b', finalChipStack: 400, handsPlayed: 20, maxWagerPower: 6, submissionDate: '2024-09-21' },
      { userId: 'user-c', finalChipStack: 75, handsPlayed: 5, maxWagerPower: 1, submissionDate: '2024-09-21' },
      { userId: 'user-d', finalChipStack: 300, handsPlayed: 18, maxWagerPower: 5, submissionDate: '2024-09-21' }
    ];

    for (const score of testScores) {
      await storage.submitHighScore(score);
    }

    const topScores = await storage.getTopHighScores(5);
    console.log('✅ Top scores retrieved:', topScores.map(s => ({ 
      userId: s.userId, 
      finalChipStack: s.finalChipStack 
    })));

    // Verify sorting (highest first)
    let isSorted = true;
    for (let i = 0; i < topScores.length - 1; i++) {
      if (topScores[i].finalChipStack < topScores[i + 1].finalChipStack) {
        isSorted = false;
        break;
      }
    }

    if (isSorted) {
      console.log('✅ Scores are properly sorted by chip stack (highest first)');
    } else {
      console.log('❌ Scores are NOT properly sorted');
      allTestsPassed = false;
    }

  } catch (error) {
    console.log('❌ Failed to test leaderboard:', error.message);
    allTestsPassed = false;
  }

  // Test 4: Test user operations
  console.log('\n4. Testing user operations...');
  try {
    const userData = {
      id: 'test-user-456',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'Player',
      profileImageUrl: null
    };

    const createdUser = await storage.upsertUser(userData);
    console.log('✅ User created successfully:', {
      id: createdUser.id,
      email: createdUser.email,
      firstName: createdUser.firstName,
      lastName: createdUser.lastName
    });

    const retrievedUser = await storage.getUser('test-user-456');
    if (retrievedUser && retrievedUser.email === 'test@example.com') {
      console.log('✅ User retrieved successfully');
    } else {
      console.log('❌ Failed to retrieve user correctly');
      allTestsPassed = false;
    }
  } catch (error) {
    console.log('❌ Failed to test user operations:', error.message);
    allTestsPassed = false;
  }

  // Final results
  console.log('\n==========================================');
  if (allTestsPassed) {
    console.log('🎉 ALL TESTS PASSED! High score storage is working correctly.');
    console.log('\n⚠️  IMPORTANT NOTE: This is using in-memory storage (MemStorage)');
    console.log('   Data will be lost when the server restarts!');
    console.log('   Consider switching to database storage for persistence.');
  } else {
    console.log('💥 SOME TESTS FAILED! There are issues with high score storage.');
  }
  console.log('==========================================');

  return allTestsPassed;
}

// Run the tests
runTests().catch(console.error);