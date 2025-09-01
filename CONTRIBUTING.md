# Contributing to ADKUI Next.js SDK

Thank you for your interest in contributing to ADKUI Next.js SDK! We welcome contributions from the community and are pleased to have them.

## 🚀 Getting Started

### Prerequisites

- Node.js (>=18.0.0)
- npm or yarn
- Git

### Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/adkui-nextjs.git
   cd adkui-nextjs
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development mode**
   ```bash
   npm run dev
   ```

4. **Run tests**
   ```bash
   npm test
   ```

## 📋 Development Guidelines

### Code Style

We use ESLint and TypeScript for code quality:

```bash
# Lint your code
npm run lint

# Fix linting issues
npm run lint:fix

# Type check
npm run type-check
```

### Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Maintenance tasks

**Examples:**
```
feat: add conditional tool registration hook
fix: resolve SSE connection issues
docs: update README with new examples
```

### Pull Request Process

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write clear, concise code
   - Add tests for new functionality
   - Update documentation as needed

3. **Test your changes**
   ```bash
   npm run test
   npm run type-check
   npm run lint
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

5. **Push and create a Pull Request**
   ```bash
   git push origin feature/your-feature-name
   ```

### Testing

We use Jest for testing:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

**Test Guidelines:**
- Write tests for all new features
- Maintain or improve test coverage
- Test both success and error cases
- Use descriptive test names

## 🏗️ Project Structure

```
adkui-nextjs/
├── src/
│   ├── context/          # React context providers
│   ├── hooks/            # Custom React hooks
│   ├── server/           # Server-side utilities
│   ├── tools/            # Built-in tools
│   ├── types.ts          # TypeScript type definitions
│   └── index.ts          # Main entry point
├── examples/             # Example applications
│   └── weather-dashboard/
├── __tests__/            # Test files
├── dist/                 # Built output (auto-generated)
└── docs/                 # Additional documentation
```

## 🐛 Bug Reports

When filing a bug report, please include:

1. **Clear description** of the issue
2. **Steps to reproduce** the bug
3. **Expected behavior** vs **actual behavior**
4. **Environment details**:
   - Node.js version
   - Next.js version
   - Operating system
   - Browser (if applicable)

**Template:**
```markdown
## Bug Description
A clear and concise description of what the bug is.

## To Reproduce
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. See error

## Expected Behavior
A clear description of what you expected to happen.

## Environment
- Node.js version: 
- Next.js version: 
- OS: 
- Browser: 
```

## 💡 Feature Requests

We welcome feature requests! Please provide:

1. **Use case**: Why is this feature needed?
2. **Proposed solution**: How should it work?
3. **Alternatives considered**: What other solutions did you consider?

## 🔧 Development Tips

### Running Examples

Test your changes with the example applications:

```bash
# Run weather dashboard example
npm run example:weather
```

### Building the Library

```bash
# Clean and build
npm run clean
npm run build
```

### Debugging

Use the debug mode in examples:

```tsx
<ADKUIProvider config={{ debug: true }}>
  {children}
</ADKUIProvider>
```

## 📚 Documentation

When contributing, please update relevant documentation:

- **README.md**: Main project documentation
- **API comments**: JSDoc comments in code
- **Examples**: Update or add example code
- **CHANGELOG.md**: Document breaking changes

## 🤝 Code of Conduct

Please note that this project is released with a [Code of Conduct](CODE_OF_CONDUCT.md). By participating in this project, you agree to abide by its terms.

## 📞 Getting Help

- **GitHub Discussions**: For questions and community discussions
- **GitHub Issues**: For bug reports and feature requests
- **Email**: cyberchou@example.com for private inquiries

## 🎉 Recognition

Contributors will be recognized in:

- **README.md**: Contributors section
- **CHANGELOG.md**: Release notes
- **GitHub**: Contributor graph

Thank you for contributing to ADKUI Next.js SDK! 🚀