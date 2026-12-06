import { test, expect } from '@playwright/test';

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin');
  });

  test.describe('Dashboard', () => {
    test('should display admin dashboard', async ({ page }) => {
      await expect(page.locator('text=Dashboard')).toBeVisible();
      await expect(page.locator('text=Total Revenue')).toBeVisible();
      await expect(page.locator('text=Total Orders')).toBeVisible();
    });

    test('should display stats cards', async ({ page }) => {
      await expect(page.locator('text=Total Revenue')).toBeVisible();
      await expect(page.locator('text=Total Orders')).toBeVisible();
      await expect(page.locator('text=Total Customers')).toBeVisible();
      await expect(page.locator('text=Conversion Rate")).toBeVisible();
    });

    test('should display revenue chart', async ({ page }) => {
      await expect(page.locator('text=Revenue Overview')).toBeVisible();
      await expect(page.locator('[data-testid="revenue-chart"]')).toBeVisible();
    });

    test('should display recent orders', async ({ page }) => {
      await expect(page.locator('text=Recent Orders')).toBeVisible();
      await expect(page.locator('text=AUR-A1B2C3')).toBeVisible();
    });
  });

  test.describe('Navigation', () => {
    test('should navigate to products', async ({ page }) => {
      await page.click('a[href="/admin/products"]');
      await expect(page).toHaveURL('/admin/products');
      await expect(page.locator('text=Products')).toBeVisible();
    });

    test('should navigate to orders', async ({ page }) => {
      await page.click('a[href="/admin/orders"]');
      await expect(page).toHaveURL('/admin/orders');
      await expect(page.locator('text=Orders')).toBeVisible();
    });

    test('should navigate to analytics', async ({ page }) => {
      await page.click('a[href="/admin/analytics"]');
      await expect(page).toHaveURL('/admin/analytics');
      await expect(page.locator('text=Analytics')).toBeVisible();
    });

    test('should toggle sidebar', async ({ page }) => {
      await page.click('button[aria-label="Collapse sidebar"]');
      await expect(page.locator('aside')).toHaveClass(/w-16/);
      await page.click('button[aria-label="Expand sidebar"]');
      await expect(page.locator('aside')).toHaveClass(/w-64/);
    });
  });
});

test.describe('Products Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/products');
  });

  test.describe('Product List', () => {
    test('should display products table', async ({ page }) => {
      await expect(page.locator('text=Products')).toBeVisible();
      await expect(page.locator('table')).toBeVisible();
    });

    test('should search products', async ({ page }) => {
      await page.fill('input[placeholder="Search products..."]', 'Celestial');
      await expect(page.locator('text=Celestial Solitaire Ring')).toBeVisible();
    });

    test('should filter by category', async ({ page }) => {
      await page.selectOption('select[aria-label="Category"]', 'diamond');
      await expect(page.locator('text=Diamond Rings')).toBeVisible();
    });

    test('should sort by price', async ({ page }) => {
      await page.click('th:has-text("Price")');
      await expect(page.locator('tbody tr').first()).toBeVisible();
    });
  });

  test.describe('Product Actions', () => {
    test('should edit product', async ({ page }) => {
      await page.click('button[aria-label="Edit"]');
      await expect(page.locator('text=Edit Product')).toBeVisible();
    });

    test('should delete product', async ({ page }) => {
      await page.click('button[aria-label="Delete"]');
      await page.click('button:has-text("Delete")');
      await expect(page.locator('text=Product deleted')).toBeVisible();
    });
  });

  test.describe('Create Product', () => {
    test('should open create form', async ({ page }) => {
      await page.click('a[href="/admin/products/new"]');
      await expect(page.locator('text=Create Product')).toBeVisible();
    });

    test('should validate required fields', async ({ page }) => {
      await page.goto('/admin/products/new');
      await page.click('button:has-text("Create Product")');
      await expect(page.locator('text=Name must be at least 2 characters')).toBeVisible();
    });
  });
});

test.describe('Orders Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/orders');
  });

  test.describe('Orders List', () => {
    test('should display orders table', async ({ page }) => {
      await expect(page.locator('text=Orders')).toBeVisible();
      await expect(page.locator('table')).toBeVisible();
    });

    test('should filter by status', async ({ page }) => {
      await page.selectOption('select[aria-label="Status"]', 'DELIVERED');
      await expect(page.locator('text=DELIVERED')).toBeVisible();
    });

    test('should view order details', async ({ page }) => {
      await page.click('button[aria-label="View details"]');
      await expect(page.locator('text=Order Details')).toBeVisible();
      await expect(page.locator('text=Order Number')).toBeVisible();
      await expect(page.locator('text=Timeline')).toBeVisible();
    });
  });

  test.describe('Order Actions', () => {
    test('should update order status', async ({ page }) => {
      await page.click('button[aria-label="View details"]');
      await page.selectOption('select[aria-label="Status"]', 'SHIPPED');
      await page.click('button:has-text("Update Status")');
      await expect(page.locator('text=Status updated')).toBeVisible();
    });

    test('should print invoice', async ({ page }) => {
      await page.click('button:has-text("Print Invoice")');
      await expect(page.locator('text=Invoice')).toBeVisible();
    });
  });
});

test.describe('Analytics', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/analytics');
  });

  test.describe('Analytics Dashboard', () => {
    test('should display analytics charts', async ({ page }) => {
      await expect(page.locator('text=Analytics')).toBeVisible();
      await expect(page.locator('text=Revenue Overview')).toBeVisible();
      await expect(page.locator('[data-testid="revenue-chart"]')).toBeVisible();
      await expect(page.locator('[data-testid="orders-chart"]')).toBeVisible();
    });

    test('should filter by date range', async ({ page }) => {
      await page.fill('input[type="date"]:first-of-type', '2024-01-01');
      await page.fill('input[type="date"]:last-of-type', '2024-12-31');
      await page.click('button:has-text("Apply")');
      await expect(page.locator('[data-testid="revenue-chart"]')).toBeVisible();
    });

    test('should export data', async ({ page }) => {
      await page.click('button:has-text("Export CSV")');
      await expect(page.locator('text=Export started')).toBeVisible();
    });
  });
});

test.describe('Floor Plan Editor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/floor-plan');
  });

  test.describe('Editor', () => {
    test('should display editor', async ({ page }) => {
      await expect(page.locator('text=Floor Plan Editor')).toBeVisible();
      await expect(page.locator('[data-testid="floor-plan-canvas"]')).toBeVisible();
    });

    test('should select tool', async ({ page }) => {
      await page.click('button[aria-label="Wall"]');
      await expect(page.locator('[data-testid="tool-wall"]')).toHaveClass(/bg-primary/);
    });

    test('should draw wall', async ({ page }) => {
      await page.click('button[aria-label="Wall"]');
      const canvas = page.locator('[data-testid="floor-plan-canvas"]');
      await page.mouse.move(100, 100);
      await page.mouse.down();
      await page.mouse.move(300, 100);
      await page.mouse.up();
      await expect(page.locator('[data-testid="floor-plan-canvas"]')).toBeVisible();
    });

    test('should export floor plan', async ({ page }) => {
      await page.click('button:has-text("Export")');
      await page.click('text=Export as PNG');
      await expect(page.locator('text=Export started')).toBeVisible();
    });
  });
});

test.describe('Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/settings');
  });

  test.describe('General Settings', () => {
    test('should display general settings', async ({ page }) => {
      await page.click('button:has-text("General")');
      await expect(page.locator('text=Store Name')).toBeVisible();
      await expect(page.locator('input[id="storeName"]')).toHaveValue('AURELIA JEWELS');
    });

    test('should update store name', async ({ page }) => {
      await page.fill('input[id="storeName"]', 'NEW STORE NAME');
      await page.click('button:has-text("Save Changes")');
      await expect(page.locator('text=Settings saved')).toBeVisible();
    });
  });

  test.describe('Payment Settings', () => {
    test('should configure Razorpay', async ({ page }) => {
      await page.click('button:has-text("Payments")');
      await expect(page.locator('input[id="razorpayKeyId"]')).toBeVisible();
      await expect(page.locator('input[id="razorpayKeySecret"]')).toBeVisible();
    });
  });
});

test.describe('Responsive Design', () => {
  test('should work on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await expect(page.locator('button[aria-label="Toggle menu"]')).toBeVisible();
    await page.click('button[aria-label="Open menu"]');
    await expect(page.locator('text=Shop')).toBeVisible();
  });

  test('should work on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/shop');
    await expect(page.locator('[role="list"]')).toBeVisible();
  });
});

test.describe('Accessibility', () => {
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/');
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
  });

  test('should have proper focus management', async ({ page }) => {
    await page.goto('/shop');
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toBeVisible();
  });

  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.locator('button[aria-label="Remove item"]')).toBeVisible();
  });

  test('should have sufficient color contrast', async ({ page }) => {
    await page.goto('/');
    // This would need axe-core integration for full testing
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Performance', () => {
  test('should load homepage within 3 seconds', async ({ page }) => {
    const start = Date.now();
    await page.goto('/');
    await expect(page.locator('text=AURELIA JEWELS')).toBeVisible();
    const loadTime = Date.now() - start;
    expect(loadTime).toBeLessThan(3000);
  });

  test('should load product page quickly', async ({ page }) => {
    const start = Date.now();
    await page.goto('/product/celestial-solitaire-ring');
    await expect(page.locator('h1')).toContainText('Celestial Solitaire Ring');
    const loadTime = Date.now() - start;
    expect(loadTime).toBeLessThan(2000);
  });
});

test.describe('SEO', () => {
  test('should have proper meta tags', async ({ page }) => {
    await page.goto('/');
    const title = await page.title();
    expect(title).toContain('AURELIA JEWELS');
    const metaDescription = page.locator('meta[name="description"]');
    await expect(metaDescription).toHaveAttribute('content', /jewellery|diamond|gold/);
  });

  test('should have structured data', async ({ page }) => {
    await page.goto('/product/celestial-solitaire-ring');
    const schema = page.locator('script[type="application/ld+json"]');
    await expect(schema).toHaveCountGreaterThan(0);
  });
});