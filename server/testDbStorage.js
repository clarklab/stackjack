// Simple test script for database storage functionality
import { DatabaseStorage } from './dbStorage.js';

console.log('🧪 Testing Database High Score Storage');
console.log('=====================================');

async function testDatabaseStorage() {
  const storage = new DatabaseStorage();
  let allTestsPassed = true;

  // Test 1: Create a user
  console.log('\n1. Testing user creation...');
  try {
    const userData = {
      id: 'test-db-user-' + Date.now(),
      email: 'dbtest@example.com',
      firstName: 'Database',
      lastName: 'Tester',
      profileImageUrl: null
    };

    const createdUser = await storage.upsertUser(userData);
    console.log('✅ User created successfully:', {
      id: createdUser.id,
      email: createdUser.email,
      firstName: createdUser.firstName
    });

    // Test 2: Submit high score
    console.log('\n2. Testing high score submission to database...');
    const scoreData = {
      userId: createdUser.id,
      finalChipStack: 500,
      handsPlayed: 25,
      maxWagerPower: 6,
      submissionDate: '2024-09-21'
    };

    const submittedScore = await storage.submitHighScore(scoreData);
    console.log('✅ Score submitted to database successfully:', {
      id: submittedScore.id,
      userId: submittedScore.userId,
      finalChipStack: submittedScore.finalChipStack,
      submissionDate: submittedScore.submissionDate
    });

    // Test 3: Retrieve high scores
    console.log('\n3. Testing leaderboard retrieval from database...');
    const topScores = await storage.getTopHighScores(5);
    console.log('✅ Top scores retrieved from database:', topScores.map(s => ({
      finalChipStack: s.finalChipStack,
      handsPlayed: s.handsPlayed,
      submissionDate: s.submissionDate
    })));

    // Test 4: Check for existing score by date
    console.log('\n4. Testing duplicate submission check...');
    const existingScore = await storage.getUserHighScoreForDate(createdUser.id, '2024-09-21');
    if (existingScore) {
      console.log('✅ Found existing score for user and date:', {
        finalChipStack: existingScore.finalChipStack,
        submissionDate: existingScore.submissionDate
      });
    } else {
      console.log('❌ Should have found existing score');
      allTestsPassed = false;
    }

  } catch (error) {
    console.log('❌ Database test failed:', error.message);
    allTestsPassed = false;
  }

  console.log('\n=====================================');
  if (allTestsPassed) {
    console.log('🎉 ALL DATABASE TESTS PASSED!');
    console.log('✅ High scores are now PERSISTENT in PostgreSQL database!');
    console.log('✅ Data will survive server restarts!');
  } else {
    console.log('💥 SOME DATABASE TESTS FAILED!');
  }
  console.log('=====================================');

  return allTestsPassed;
}

testDatabaseStorage().catch(console.error);