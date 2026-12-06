# Contributing to AURELIA JEWELS

Thank you for your interest in contributing to AURELIA JEWELS! This document provides guidelines for contributing to the project.

## 🤝 Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md). Please read it before contributing.

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- pnpm 9+
- Docker & Docker Compose
- Git

### Development Setup
```bash
# 1. Fork and clone the repository
git clone https://github.com/your-org/aurelia-jewels.git
cd aurelia-jewels

# 2. Install dependencies
pnpm install

# 3. Start infrastructure
docker-compose up -d

# 4. Set up environment
cp .env.example .env.local
# Edit .env.local with your configuration

# 5. Initialize database
pnpm run db:generate
pnpm run db:migrate
pnpm run db:seed

# 6. Generate placeholder assets
pnpm run assets:generate

# 7. Start development server
pnpm run dev
```

## 🔄 Development Workflow

### Branch Naming
- `feature/description` - New features
- `fix/description` - Bug fixes
- `refactor/description` - Code refactoring
- `docs/description` - Documentation updates
- `chore/description` - Maintenance tasks

### Commit Messages
Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code refactoring
- `docs`: Documentation
- `style`: Formatting, missing semicolons, etc.
- `test`: Adding tests
- `chore`: Maintenance tasks
- `perf`: Performance improvements
- `ci`: CI/CD changes

Examples:
```
feat(cart): add save for later functionality
fix(3d): resolve memory leak in showroom
refactor(animations): optimize anime.js cleanup
docs(api): update payment webhook documentation
```

### Pull Request Process

1. **Create a branch** from `main` with descriptive name
2. **Make changes** following our coding standards
3. **Write tests** for new functionality
4. **Run all checks** locally:
   ```bash
   pnpm run lint
   pnpm run typecheck
   pnpm run test
   pnpm run build
   ```
4. **Push and create PR** with descriptive title and description
5. **Request review** from appropriate team members
5. **Address feedback** and iterate
6. **Merge** after approvals

### PR Requirements
- [ ] All CI checks pass
- [ ] At least 1 approval from relevant team
- [ ] No merge conflicts
- [ ] Descriptive PR title and description
- [ ] Related issue linked
- [ ] Screenshots/videos for UI changes
- [ ] Tests added/updated
- [ ] Documentation updated

## 📝 Coding Standards

### TypeScript
- Strict mode enabled
- No `any` types (use `unknown` or proper types)
- Explicit return types for public functions
- Use interfaces over types for object shapes
- Prefer `const` over `let`
- Use functional programming patterns where appropriate

### React
- Functional components with hooks
- Use `React.FC` sparingly (prefer implicit types)
- Custom hooks for reusable logic
- Proper prop typing with interfaces
- Memoization where appropriate (`useMemo`, `useCallback`, `React.memo`)
- Proper cleanup in `useEffect`

### Styling
- Tailwind CSS utility classes
- CSS variables for theming
- Mobile-first responsive design
- Consistent spacing scale
- Semantic color naming

### Animations
- Use Anime.js v4 modular imports
- Always create animations inside `createScope` in `useEffect`/`useLayoutEffect`
- Call `scope.revert()` on cleanup
- Respect `prefers-reduced-motion`
- Prefer `transform` and `opacity` over layout properties

### 3D/Three.js
- Use React Three Fiber patterns
- Proper disposal of geometries/materials
- Instancing for repeated objects
- LOD for complex models
- Proper lighting setup (HDRI + direct lights)

### Database
- Prisma for all database operations
- Proper indexing on query columns
- Transactions for multi-step operations
- Soft deletes where appropriate
- Audit logging for sensitive operations

## 🧪 Testing Guidelines

### Unit Tests
- Test pure functions and custom hooks
- Mock external dependencies
- Aim for >80% coverage on critical paths
- Use descriptive test names: `should do X when Y`

### Integration Tests
- Test API endpoints
- Test database operations
- Test payment flows (with mocks)

### E2E Tests
- Critical user journeys
- Payment flows
- Authentication flows
- 3D showroom navigation

### Test Commands
```bash
# Unit tests
pnpm run test

# Watch mode
pnpm run test:watch

# Coverage
pnpm run test -- --coverage

# E2E tests
pnpm run test:e2e
```

## 📦 Commit & PR Checklist

Before submitting a PR, ensure:

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No console errors/warnings
- [ ] No TypeScript errors
- [ ] No ESLint errors
- [ ] Build passes
- [ ] All tests pass
- [ ] Lighthouse scores meet thresholds
- [ ] Accessibility audit passes
- [ ] Bundle size within limits

## 🔒 Security

### Reporting Vulnerabilities
**DO NOT** create public issues for security vulnerabilities. Instead, email security@aureliajewels.com with details.

### Security Best Practices
- Never commit secrets/credentials
- Use environment variables for config
- Validate all user inputs
- Use parameterized queries
- Keep dependencies updated
- Run `pnpm audit` regularly

## 📦 Release Process

### Versioning
We follow [Semantic Versioning](https://semver.org/):
- MAJOR: Breaking changes
- MINOR: New features (backward compatible)
- PATCH: Bug fixes (backward compatible)

### Release Steps
1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Create release PR
4. Merge to `main`
5. GitHub Actions builds and deploys
6. Verify deployment
7. Announce release

## 🏷️ Release Process

### Versioning
We follow [Semantic Versioning](https://semver.org/):
- MAJOR: Breaking changes
- MINOR: New features (backward compatible)
- PATCH: Bug fixes (backward compatible)

### Release Steps
1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Create release PR
4. Merge to `main`
5. GitHub Actions builds and deploys
6. Verify deployment
7. Announce release

## 🏷️ Labels

We use labels to categorize issues and PRs:

- `bug` - Something isn't working
- `enhancement` - New feature or improvement
- `documentation` - Documentation improvements
- `good first issue` - Good for newcomers
- `help wanted` - Extra attention needed
- `priority: high` - Urgent
- `priority: low` - Low priority
- `wontfix` - Not planned
- `duplicate` - Duplicate issue
- `question` - Question about the project

## 🏆 Recognition

Contributors will be recognized in:
- `CONTRIBUTORS.md`
- Release notes
- GitHub contributors graph
- Annual contributor appreciation

## 📄 License

By contributing, you agree that your contributions will be licensed under the project's [MIT License](LICENSE).

---

Thank you for contributing to AURELIA JEWELS! 💎