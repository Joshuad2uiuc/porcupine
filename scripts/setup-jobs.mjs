// Setup script to initialize pg-boss tables
import PgBoss from 'pg-boss';
import { config } from 'dotenv';

// Load environment variables
config();

async function setupJobs() {
  const boss = new PgBoss({
    connectionString: process.env.DATABASE_URL,
    schema: 'jobs'
  });

  try {
    console.log('Setting up pg-boss with connection:', process.env.DATABASE_URL?.replace(/:[^:@]*@/, ':***@'));
    
    // Start pg-boss (this will create the necessary tables)
    await boss.start();
    
    console.log('✅ pg-boss setup completed successfully!');
    console.log('📋 Job tables created in the "jobs" schema');
    
    // Stop pg-boss
    await boss.stop();
    
    console.log('🎉 Setup complete. You can now use job processing.');
    
  } catch (error) {
    console.error('❌ Failed to setup pg-boss:', error.message);
    process.exit(1);
  }
}

setupJobs();