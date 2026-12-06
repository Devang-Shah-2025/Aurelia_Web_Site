import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test.describe('Login Page', () => {
    test('should display login form', async ({ page }) => {
      await expect(page.locator('h1')).toContainText('Welcome Back');
      await expect(page.locator('input[type="email"]')).toBeVisible();
      await expect(page.locator('input[type="password"]')).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test('should show error for invalid email', async ({ page }) => {
      await page.fill('input[type="email"]', 'invalid-email');
      await page.fill('input[type="password"]', 'password123');
      await page.click('button[type="submit"]');
      await expect(page.locator('text=Please enter a valid email address')).toBeVisible();
    });

    test('should show error for short password', async ({ page }) => {
      await page.fill('input[type="email"]', 'test@example.com');
      await page.fill('input[type="password"]', '123');
      await page.click('button[type="submit"]');
      await expect(page.locator('text=Password must be at least 8 characters')).toBeVisible();
    });

    test('should show error for invalid credentials', async ({ page }) => {
      await page.fill('input[type="email"]', 'nonexistent@example.com');
      await page.fill('input[type="password"]', 'wrongpassword');
      await page.click('button[type="submit"]');
      await expect(page.locator('text=Invalid email or password')).toBeVisible();
    });

    test('should toggle password visibility', async ({ page }) => {
      await page.fill('input[type="password"]', 'password123');
      await expect(page.locator('input[type="password"]')).toBeVisible();
      await page.click('button[aria-label="Show password"]');
      await expect(page.locator('input[type="text"]')).toBeVisible();
      await page.click('button[aria-label="Hide password"]');
      await expect(page.locator('input[type="password"]')).toBeVisible();
    });

    test('should navigate to register page', async ({ page }) => {
      await page.click('a:has-text("Create an Account")');
      await expect(page).toHaveURL('/register');
    });

    test('should navigate to forgot password', async ({ page }) => {
      await page.click('a:has-text("Forgot password?")');
      await expect(page).toHaveURL('/forgot-password');
    });
  });

  test.describe('Registration Page', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/register');
    });

    test('should display registration form', async ({ page }) => {
      await expect(page.locator('h1')).toContainText('Create Your Account');
      await expect(page.locator('input[name="name"]')).toBeVisible();
      await expect(page.locator('input[name="email"]')).toBeVisible();
      await expect(page.locator('input[name="password"]')).toBeVisible();
      await expect(page.locator('input[name="confirmPassword"]')).toBeVisible();
      await expect(page.locator('input[type="checkbox"]')).toBeVisible();
    });

    test('should validate password strength', async ({ page }) => {
      await page.fill('input[name="password"]', 'weak');
      await expect(page.locator('text=Weak')).toBeVisible();
      
      await page.fill('input[name="password"]', 'StrongPass123!');
      await expect(page.locator('text=Strong')).toBeVisible();
    });

    test('should validate password match', async ({ page }) => {
      await page.fill('input[name="password"]', 'StrongPass123!');
      await page.fill('input[name="confirmPassword"]', 'DifferentPass123!');
      await expect(page.locator('text=Passwords do not match')).toBeVisible();
    });

    test('should require terms acceptance', async ({ page }) => {
      await page.fill('input[name="name"]', 'Test User');
      await page.fill('input[name="email"]', 'test@example.com');
      await page.fill('input[name="password"]', 'StrongPass123!');
      await page.fill('input[name="confirmPassword"]', 'StrongPass123!');
      await page.click('button[type="submit"]');
      await expect(page.locator('text=You must accept the terms and conditions')).toBeVisible();
    });
  });

  test.describe('Forgot Password', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/forgot-password');
    });

    test('should display forgot password form', async ({ page }) => {
      await expect(page.locator('h1')).toContainText('Forgot Password?');
      await expect(page.locator('input[type="email"]')).toBeVisible();
      await expect(page.locator('button:has-text("Send Reset Link")')).toBeVisible();
    });

    test('should send reset email', async ({ page }) => {
      await page.fill('input[type="email"]', 'test@example.com');
      await page.click('button:has-text("Send Reset Link")');
      await expect(page.locator('text=Reset link sent! Check your email.')).toBeVisible();
    });
  });
});