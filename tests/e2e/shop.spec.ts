import { test, expect } from '@playwright/test';

test.describe('Shop & Product Catalog', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/shop');
  });

  test.describe('Product Listing', () => {
    test('should display product grid', async ({ page }) => {
      await expect(page.locator('[role="list"]')).toBeVisible();
      await expect(page.locator('[role="listitem"]')).toHaveCountGreaterThan(0);
    });

    test('should filter by category', async ({ page }) => {
      await page.click('button:has-text("Category")');
      await page.click('text=Diamond Jewellery');
      await expect(page.locator('[role="listitem"]')).toHaveCountGreaterThan(0);
      await expect(page.locator('text=Diamond Jewellery')).toBeVisible();
    });

    test('should filter by metal', async ({ page }) => {
      await page.click('button:has-text("Metal")');
      await page.click('text=Yellow Gold');
      await expect(page.locator('[role="listitem"]')).toHaveCountGreaterThan(0);
    });

    test('should sort by price', async ({ page }) => {
      await page.selectOption('select[aria-label="Sort by"]', 'price-asc');
      await expect(page.locator('[role="listitem"]').first()).toBeVisible();
    });

    test('should filter by price range', async ({ page }) => {
      await page.fill('input[placeholder="Min"]', '10000');
      await page.fill('input[placeholder="Max"]', '50000');
      await page.keyboard.press('Enter');
      await expect(page.locator('[role="listitem"]')).toHaveCountGreaterThan(0);
    });

    test('should sort by newest', async ({ page }) => {
      await page.selectOption('select[aria-label="Sort by"]', 'newest');
      await expect(page.locator('[role="listitem"]').first()).toBeVisible();
    });

    test('should toggle grid/list view', async ({ page }) => {
      await page.click('button[aria-label="List view"]');
      await expect(page.locator('[role="list"]')).toHaveClass(/flex-col/);
      await page.click('button[aria-label="Grid view"]');
      await expect(page.locator('[role="list"]')).toHaveClass(/grid/);
    });
  });

  test.describe('Product Filters', () => {
    test('should show active filter count', async ({ page }) => {
      await page.click('button:has-text("Metal")');
      await page.click('text=Yellow Gold');
      await expect(page.locator('text=1 active filter')).toBeVisible();
    });

    test('should clear all filters', async ({ page }) => {
      await page.click('button:has-text("Metal")');
      await page.click('text=Yellow Gold');
      await page.click('button:has-text("Clear all")');
      await expect(page.locator('text=0 active filters')).toBeVisible();
    });
  });
});

test.describe('Product Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/product/celestial-solitaire-ring');
  });

  test.describe('Product Gallery', () => {
    test('should display main product image', async ({ page }) => {
      await expect(page.locator('[data-testid="main-image"]')).toBeVisible();
    });

    test('should switch thumbnail images', async ({ page }) => {
      const thumbnails = page.locator('[data-testid="thumbnail"]');
      await expect(thumbnails.first()).toBeVisible();
      await thumbnails.nth(1).click();
      await expect(page.locator('[data-testid="main-image"]')).toHaveAttribute('src', /thumbnail-1/);
    });

    test('should open AR viewer', async ({ page }) => {
      await page.click('button:has-text("View in AR")');
      await expect(page.locator('model-viewer')).toBeVisible();
    });
  });

  test.describe('Product Variants', () => {
    test('should select metal', async ({ page }) => {
      await page.click('button:has-text("White Gold")');
      await expect(page.locator('button:has-text("White Gold")')).toHaveClass(/border-primary/);
    });

    test('should select purity', async ({ page }) => {
      await page.click('button:has-text("18K")');
      await expect(page.locator('button:has-text("18K")')).toHaveClass(/border-primary/);
    });

    test('should select size', async ({ page }) => {
      await page.click('button:has-text("14")');
      await expect(page.locator('button:has-text("14")')).toHaveClass(/border-primary/);
    });
  });

  test.describe('Add to Cart', () => {
    test('should add product to cart', async ({ page }) => {
      await page.click('button:has-text("Add to Cart")');
      await expect(page.locator('text=Added to cart')).toBeVisible();
    });

    test('should update quantity', async ({ page }) => {
      await page.click('button[aria-label="Increase quantity"]');
      await expect(page.locator('text=2')).toBeVisible();
    });
  });

  test.describe('Wishlist', () => {
    test('should toggle wishlist', async ({ page }) => {
      await page.click('button[aria-label="Add to wishlist"]');
      await expect(page.locator('button[aria-label="Remove from wishlist"]')).toBeVisible();
    });
  });

  test.describe('Reviews', () => {
    test('should display reviews', async ({ page }) => {
      await expect(page.locator('text=Customer Reviews')).toBeVisible();
      await expect(page.locator('[data-testid="review-card"]')).toHaveCountGreaterThan(0);
    });

    test('should filter by rating', async ({ page }) => {
      await page.click('button:has-text("5 Star")');
      await expect(page.locator('[data-testid="review-card"]')).toHaveCountGreaterThan(0);
    });
  });
});

test.describe('Cart & Checkout Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
  });

  test.describe('Cart Page', () => {
    test('should display cart items', async ({ page }) => {
      await expect(page.locator('[data-testid="cart-item"]')).toHaveCountGreaterThan(0);
    });

    test('should update quantity', async ({ page }) => {
      await page.click('button[aria-label="Increase quantity"]');
      await expect(page.locator('text=2')).toBeVisible();
    });

    test('should remove item', async ({ page }) => {
      await page.click('button[aria-label="Remove item"]');
      await expect(page.locator('text=Item removed')).toBeVisible();
    });

    test('should apply coupon', async ({ page }) => {
      await page.fill('input[placeholder="Enter promo code"]', 'WELCOME10');
      await page.click('button:has-text("Apply")');
      await expect(page.locator('text=Coupon applied')).toBeVisible();
    });

    test('should show price breakdown', async ({ page }) => {
      await expect(page.locator('text=Subtotal')).toBeVisible();
      await expect(page.locator('text=Shipping")).toBeVisible();
      await expect(page.locator('text=Tax")).toBeVisible();
      await expect(page.locator('text=Total')).toBeVisible();
    });
  });

  test.describe('Checkout Flow', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/checkout');
    });

    test('should display shipping form', async ({ page }) => {
      await expect(page.locator('text=Shipping Information')).toBeVisible();
      await expect(page.locator('input[name="shippingAddress.firstName"]')).toBeVisible();
    });

    test('should validate required fields', async ({ page }) => {
      await page.click('button:has-text("Continue to Payment")');
      await expect(page.locator('text=First name is required')).toBeVisible();
    });

    test('should auto-fill from account', async ({ page }) => {
      // Would need authenticated user
      await expect(page.locator('input[name="shippingAddress.firstName"]')).toHaveValue('John');
    });

    test('should select shipping method', async ({ page }) => {
      await page.click('label:has-text("Express Shipping")');
      await expect(page.locator('text=Express Shipping')).toBeVisible();
    });

    test('should apply coupon', async ({ page }) => {
      await page.fill('input[placeholder="Enter promo code"]', 'WELCOME10');
      await page.click('button:has-text("Apply")');
      await expect(page.locator('text=Coupon applied')).toBeVisible();
    });

    test('should select payment method', async ({ page }) => {
      await page.click('label:has-text("Razorpay")');
      await expect(page.locator('text=Razorpay')).toBeVisible();
    });

    test('should show order review', async ({ page }) => {
      // Navigate to review step
      await page.click('button:has-text("Continue to Payment")');
      await page.click('button:has-text("Review Order")');
      await expect(page.locator('text=Order Review')).toBeVisible();
      await expect(page.locator('text=Order Summary')).toBeVisible();
    });
  });
});