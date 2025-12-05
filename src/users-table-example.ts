import { markdownTable } from 'markdown-table';
import assert from 'node:assert';

// Define a User type
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

// Sample array of users
const users: User[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'Alice Williams', email: 'alice@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Charlie Brown', email: 'charlie@example.com', role: 'Viewer', status: 'Active' },
];

/**
 * Converts an array of users to a markdown table using markdown-table library
 */
function usersToMarkdownTable(users: User[]): string {
  if (users.length === 0) {
    return 'No users found.';
  }

  // Convert users to 2D array format required by markdown-table
  // First row is the header
  const tableData = [
    ['ID', 'Name', 'Email', 'Role', 'Status'],
    ...users.map(user => [
      String(user.id),
      user.name,
      user.email,
      user.role,
      user.status
    ])
  ];

  return markdownTable(tableData);
}

/**
 * Advanced version with custom alignment
 */
function usersToMarkdownTableWithAlignment(users: User[]): string {
  if (users.length === 0) {
    return 'No users found.';
  }

  const tableData = [
    ['ID', 'Name', 'Email', 'Role', 'Status'],
    ...users.map(user => [
      String(user.id),
      user.name,
      user.email,
      user.role,
      user.status
    ])
  ];

  // Align columns: left, left, left, center, right
  return markdownTable(tableData, {
    align: ['l', 'l', 'l', 'c', 'r']
  });
}

/**
 * Generic function to convert any array of objects to markdown table
 */
function objectsToMarkdownTable<T extends Record<string, any>>(
  data: T[],
  options?: {
    columns?: string[];
    align?: Array<'l' | 'c' | 'r'>;
  }
): string {
  if (data.length === 0) {
    return 'No data found.';
  }

  const fstObj = data[0];

  assert(fstObj, 'Data array is empty');

  // Get column keys from first object or use provided columns
  const keys = options?.columns || Object.keys(fstObj);

  // Create header row with capitalized column names
  const headers = keys.map(key =>
    key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim()
  );

  // Convert data rows
  const rows = data.map(item =>
    keys.map(key => String(item[key] ?? ''))
  );

  const tableData = [headers, ...rows];

  return markdownTable(tableData, {
    align: options?.align
  });
}

// Example usage
console.log('=== Basic Example ===\n');
const basicTable = usersToMarkdownTable(users);
console.log(basicTable);

console.log('\n\n=== With Custom Alignment ===\n');
const alignedTable = usersToMarkdownTableWithAlignment(users);
console.log(alignedTable);

console.log('\n\n=== Active Users Only ===\n');
const activeUsers = users.filter(user => user.status === 'Active');
const activeTable = usersToMarkdownTable(activeUsers);
console.log(activeTable);

console.log('\n\n=== Using Generic Function ===\n');
const genericTable = objectsToMarkdownTable(users, {
  columns: ['name', 'email', 'role'],
  align: ['l', 'l', 'c']
});
console.log(genericTable);

console.log('\n\n=== Different Data Structure ===\n');
const products = [
  { sku: 'A001', product: 'Laptop', price: 999.99, stock: 15 },
  { sku: 'A002', product: 'Mouse', price: 29.99, stock: 150 },
  { sku: 'A003', product: 'Keyboard', price: 79.99, stock: 75 }
];

const productsTable = objectsToMarkdownTable(products, {
  align: ['l', 'l', 'r', 'r']
});
console.log(productsTable);
