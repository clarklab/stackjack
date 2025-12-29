/**
 * Startup validation script to check all required environment variables
 * This runs before the application starts to ensure all dependencies are configured
 */

// Define required environment variables for the application
interface EnvironmentConfig {
  required: {
    name: string;
    description: string;
    validator?: (value: string) => boolean;
    defaultValue?: string;
  }[];
  optional: {
    name: string;
    description: string;
    defaultValue?: string;
  }[];
}

const environmentConfig: EnvironmentConfig = {
  required: [
    {
      name: 'DATABASE_URL',
      description: 'PostgreSQL database connection string for primary storage',
      validator: (value: string) => {
        return value.startsWith('postgresql://') || value.startsWith('postgres://');
      }
    }
  ],
  optional: [
    {
      name: 'SUPABASE_URL',
      description: 'Supabase project URL for authentication and additional features',
      validator: (value: string) => {
        try {
          const url = new URL(value);
          return url.protocol === 'https:' && url.hostname.includes('supabase.co');
        } catch {
          return false;
        }
      }
    },
    {
      name: 'SUPABASE_ANON_KEY',
      description: 'Supabase anonymous key for client authentication',
      validator: (value: string) => {
        return value.includes('.') && value.length > 100; // Basic JWT validation
      }
    },
    {
      name: 'NODE_ENV',
      description: 'Application environment mode',
      defaultValue: 'development'
    }
  ]
};

// Utility function to validate URL format
function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// Environment validation function
export function validateEnvironment(): { 
  isValid: boolean; 
  errors: string[]; 
  warnings: string[];
  summary: string;
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  let criticalErrorsFound = false;

  console.log('🚀 [Startup] Validating environment configuration...');

  // Check required environment variables
  for (const envVar of environmentConfig.required) {
    const value = process.env[envVar.name];
    
    if (!value) {
      errors.push(`❌ Required environment variable missing: ${envVar.name}`);
      errors.push(`   Description: ${envVar.description}`);
      errors.push(`   Please set this variable in your production secrets or .env file`);
      criticalErrorsFound = true;
    } else if (envVar.validator && !envVar.validator(value)) {
      errors.push(`❌ Invalid format for required variable: ${envVar.name}`);
      errors.push(`   Description: ${envVar.description}`);
      errors.push(`   Current value format is invalid`);
      criticalErrorsFound = true;
    } else {
      console.log(`✅ [Startup] ${envVar.name}: Valid`);
    }
  }

  // Check optional environment variables
  for (const envVar of environmentConfig.optional) {
    const value = process.env[envVar.name];
    
    if (!value) {
      warnings.push(`⚠️  Optional environment variable missing: ${envVar.name}`);
      warnings.push(`   Description: ${envVar.description}`);
      warnings.push(`   This may limit application functionality`);
      if (envVar.defaultValue) {
        console.log(`⚙️  [Startup] ${envVar.name}: Using default value (${envVar.defaultValue})`);
      } else {
        console.log(`⚙️  [Startup] ${envVar.name}: Missing (optional)`);
      }
    } else if (envVar.validator && !envVar.validator(value)) {
      warnings.push(`⚠️  Invalid format for optional variable: ${envVar.name}`);
      warnings.push(`   Description: ${envVar.description}`);
      warnings.push(`   Application will continue but functionality may be limited`);
      console.log(`⚠️  [Startup] ${envVar.name}: Invalid format (non-critical)`);
    } else {
      console.log(`✅ [Startup] ${envVar.name}: Valid`);
    }
  }

  // Print summary
  if (errors.length === 0 && warnings.length === 0) {
    console.log('🎉 [Startup] All environment variables are properly configured!');
  } else if (!criticalErrorsFound) {
    console.log('✅ [Startup] Core environment configuration is valid');
    if (warnings.length > 0) {
      console.log(`⚠️  [Startup] ${warnings.length} non-critical configuration warnings found`);
    }
  } else {
    console.log('❌ [Startup] Critical environment configuration errors found');
  }

  const summary = criticalErrorsFound 
    ? 'Environment validation failed - critical errors detected'
    : warnings.length > 0 
      ? 'Environment validation passed with warnings'
      : 'Environment validation passed successfully';

  return {
    isValid: !criticalErrorsFound,
    errors,
    warnings,
    summary
  };
}

// Detailed error reporting
export function reportEnvironmentIssues(validation: ReturnType<typeof validateEnvironment>): void {
  if (validation.errors.length > 0) {
    console.error('\n🚨 [Startup] CRITICAL ENVIRONMENT ERRORS:');
    validation.errors.forEach(error => console.error(error));
    console.error('\n📖 [Startup] To fix these errors:');
    console.error('   1. For development: Create a .env file with the required variables');
    console.error('   2. For production: Set secrets in your deployment environment');
    console.error('   3. For Replit: Use the Secrets tab to add environment variables');
    console.error('\n');
  }

  if (validation.warnings.length > 0) {
    console.warn('\n⚠️  [Startup] ENVIRONMENT WARNINGS:');
    validation.warnings.forEach(warning => console.warn(warning));
    console.warn('\n💡 [Startup] These warnings won\'t prevent startup but may limit functionality');
    console.warn('\n');
  }
}

// Main validation function called at startup
export function runStartupValidation(): boolean {
  const validation = validateEnvironment();
  
  if (!validation.isValid || validation.warnings.length > 0) {
    reportEnvironmentIssues(validation);
  }
  
  // Always allow startup but log the status
  console.log(`📋 [Startup] ${validation.summary}`);
  return true; // Allow startup even with warnings
}