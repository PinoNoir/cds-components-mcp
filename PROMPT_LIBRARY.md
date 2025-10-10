# SDS Components MCP - Prompt Library

A collection of helpful prompts to assist developers in building UI with the design system through the MCP server.

## Table of Contents

- [Component Discovery](#component-discovery)
- [Component Usage](#component-usage)
- [Building Features](#building-features)
- [Design System Exploration](#design-system-exploration)
- [Code Generation](#code-generation)
- [Validation & Best Practices](#validation--best-practices)
- [Advanced Workflows](#advanced-workflows)

---

## Component Discovery

### Finding Components by Purpose

```
What components are available for displaying user profiles?
```

```
Find all components related to forms and inputs
```

```
Search for components that handle data tables or grids
```

```
What navigation components are available in the design system?
```

```
Show me all button variants and interactive components
```

### Finding Components by Feature

```
Find components with loading or skeleton states
```

```
What components support dark mode or theming?
```

```
Search for components with animation capabilities
```

```
Find all accessible form components (ARIA-compliant)
```

```
What components are available for displaying notifications or alerts?
```

### Exploring by Category

```
List all layout components (Grid, Container, Stack, etc.)
```

```
Show me all typography components and text utilities
```

```
What card and content display components exist?
```

```
Find all overlay components (Modal, Drawer, Tooltip, etc.)
```

---

## Component Usage

### Getting Component Details

```
Get the full documentation for the Button component
```

```
Show me all available props for the DataTable component
```

```
What are the required props for the Modal component?
```

```
Get usage examples for the DatePicker component
```

```
Show me the type definitions for the Accordion component
```

### Understanding Props

```
What props does the Card component accept?
```

```
Which props are required vs optional for the Select component?
```

```
What are the available variants for the Badge component?
```

```
Show me prop types and descriptions for the Avatar component
```

```
What callback props does the Form component support?
```

### Import Statements

```
Generate the import statement for the Button component
```

```
How do I import multiple components (Button, Card, Modal) from the design system?
```

```
Show me the correct way to import design tokens
```

---

## Building Features

### Authentication & User Management

```
Help me build a login form using design system components
```

```
Create a user registration flow with form validation
```

```
Build a user profile page with avatar, badges, and cards
```

```
Design a password reset form with appropriate input components
```

```
Create an account settings page with tabs and form sections
```

### Data Display

```
Build a dashboard with cards showing key metrics
```

```
Create a data table with sorting, filtering, and pagination
```

```
Design a product listing page with cards and filters
```

```
Build a timeline or activity feed component
```

```
Create a kanban board layout using design system components
```

### Forms & Inputs

```
Build a multi-step form wizard
```

```
Create a search interface with autocomplete
```

```
Design a contact form with validation
```

```
Build a filter panel with checkboxes, selects, and date pickers
```

```
Create an inline editing interface for a data table
```

### Navigation & Layout

```
Build a responsive sidebar navigation
```

```
Create a breadcrumb navigation for nested pages
```

```
Design a top navigation bar with dropdowns
```

```
Build a tabbed interface for organizing content
```

```
Create a responsive page layout with header, sidebar, and content area
```

### Notifications & Feedback

```
Implement a toast notification system
```

```
Create an alert banner for important messages
```

```
Build a loading state for data fetching
```

```
Design an empty state for no results
```

```
Create a confirmation modal for destructive actions
```

---

## Design System Exploration

### Discovering Patterns

```
What design patterns are available for error handling?
```

```
Show me common layout patterns in the design system
```

```
What are the recommended spacing and sizing conventions?
```

```
Explore color tokens and theme variables
```

```
What typography scales and font tokens are available?
```

### Component Relationships

```
What components work well together for building a form?
```

```
Find components that are commonly used with the Modal component
```

```
What are the dependencies for the DataTable component?
```

```
Show me component composition examples (e.g., Card + Avatar + Badge)
```

### Accessibility

```
What accessibility features does the Select component have?
```

```
Find components with built-in keyboard navigation
```

```
Which components support screen readers?
```

```
What ARIA attributes are used in the Modal component?
```

---

## Code Generation

### Component Scaffolding

```
Generate boilerplate code for a Button with primary variant
```

```
Create example code for a Card with header, body, and footer
```

```
Generate a complete form example using design system inputs
```

```
Create a responsive grid layout example
```

```
Generate code for a Modal with form content
```

### With Specific Props

```
Generate a Button with onClick handler, loading state, and disabled prop
```

```
Create a Select component with options, onChange, and error state
```

```
Generate a DataTable with columns, data, sorting, and pagination
```

```
Create an Avatar with fallback initials and size variants
```

### TypeScript Examples

```
Generate TypeScript types for a form using design system components
```

```
Create a typed component that uses the Button with all props
```

```
Generate prop types for a custom component using design system inputs
```

---

## Validation & Best Practices

### Prop Validation

```
Validate this Button usage: {variant: "primary", size: "lg", disabled: true}
```

```
Check if these props are correct for Modal: {open: true, onClose: handleClose, title: "Confirm"}
```

```
Validate this Select component configuration
```

### Best Practices

```
What's the recommended way to handle form state with these components?
```

```
How should I compose Card and Button components together?
```

```
What's the best practice for handling loading states in forms?
```

```
How should I implement error handling with these form components?
```

### Pattern Validation

```
Is this the correct way to build a multi-select filter?
```

```
Validate my approach to building a responsive navigation
```

```
Check if this form validation pattern follows design system conventions
```

---

## Advanced Workflows

### Component Comparison

```
Compare Button vs IconButton - when should I use each?
```

```
What's the difference between Modal and Drawer components?
```

```
Compare Select vs Autocomplete for search functionality
```

```
When should I use Card vs Panel components?
```

### Migration & Refactoring

```
I'm using a custom button - show me how to migrate to the design system Button
```

```
Help me refactor this form to use design system components
```

```
What design system components can replace this custom table?
```

```
Migrate this layout from custom CSS to design system layout components
```

### Composing Complex UIs

```
Help me build a dashboard with header, sidebar, cards, and data tables
```

```
Create a complete e-commerce product page using design system components
```

```
Build a settings page with tabs, forms, and validation
```

```
Design an admin panel with navigation, data tables, and modals
```

### Performance & Optimization

```
What's the most efficient way to render large data tables?
```

```
How should I handle lazy loading with these components?
```

```
Best practices for code-splitting design system components
```

```
Optimize this component composition for better performance
```

---

## Context-Specific Prompts

### For Beginners

```
I'm new to this design system - what are the essential components to learn first?
```

```
Show me a simple example of building a page with the design system
```

```
What's the quickest way to build a form?
```

```
Give me a starter template for a typical page layout
```

### For Designers Implementing Specs

```
I have a design with a card grid layout - which components should I use?
```

```
The design shows a modal with form inputs - help me implement it
```

```
Match these design specs to the appropriate components
```

```
The mockup has a navigation sidebar - what components fit this pattern?
```

### For Experienced Developers

```
Show me advanced composition patterns with these components
```

```
How can I extend the Button component with custom variants?
```

```
What's the render prop pattern support in form components?
```

```
How do I integrate these components with React Hook Form?
```

---

## Troubleshooting Prompts

```
The Modal isn't closing - what props am I missing?
```

```
Why isn't my form validation working with these components?
```

```
The DataTable sorting isn't working - check my implementation
```

```
I'm getting TypeScript errors with the Select component - help me fix it
```

```
The layout is breaking on mobile - which responsive props should I use?
```

---

## Quick Reference Prompts

### Installation & Setup

```
How do I install and import components from @pinonoir/sds-ui?
```

```
What peer dependencies does the design system require?
```

```
Show me the basic setup for using design tokens
```

### Styling & Theming

```
How do I apply custom themes to components?
```

```
What CSS variables are available for styling?
```

```
Show me how to override component styles
```

### Integration

```
How do I use these components with Next.js?
```

```
Integrate design system components with React Router
```

```
Using components with state management (Redux/Zustand)
```

---

## Tips for Effective Prompts

### Be Specific

❌ **Vague:** "Show me buttons"
✅ **Specific:** "Show me all Button variants with their props and usage examples"

### Provide Context

❌ **No context:** "Help me build a form"
✅ **With context:** "Help me build a user registration form with email, password, and submit button using validation"

### Ask Follow-ups

```
1. "Find form components"
2. "Get details for the Input component"
3. "Generate a login form using Input and Button components"
4. "Validate this form implementation"
```

### Combine Actions

```
Find all card components, show their props, and generate an example for a product card with image, title, description, and action button
```

---

## Advanced Techniques

### Chain Multiple Queries

```
1. Search for layout components
2. Get details on the Grid component
3. Generate a 3-column grid layout example
4. Validate the generated code
```

### Use MCP Tools Directly

If you know the MCP tools, you can reference them:

```
Use search_components to find all "button" components, then use get_component_details for each result
```

### Request Specific Output Formats

```
Generate a Button component example in TypeScript with full type annotations
```

```
Show me the Select component props in a table format
```

```
Export component documentation as markdown
```

---

## Example Conversations

### Building a Complete Feature

**User:** "I need to build a user profile edit page"

**Claude:** *Searches for relevant components*

**User:** "Show me the Form, Input, Button, and Avatar components"

**Claude:** *Retrieves component details*

**User:** "Generate a profile form with name, email, bio inputs and an avatar uploader"

**Claude:** *Generates code example*

**User:** "Validate this implementation with form validation"

**Claude:** *Validates and suggests improvements*

---

## Community Contributions

Have a helpful prompt pattern? Submit it via:
- GitHub Issues
- Pull Requests to this file
- Community discussions

---

## Updates

This prompt library is updated regularly. Check back for:
- New component-specific prompts
- Advanced patterns
- Community-contributed examples
- Integration guides

**Last Updated:** 2025-10-09
**Version:** 1.0.0
