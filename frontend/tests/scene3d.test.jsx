import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import JarShelf from '../src/components/JarShelf.jsx';
import CategoryStacks from '../src/features/analytics/components/CategoryStacks.jsx';

// The test browser has no 3D, like an old computer. All information must still be there.
describe('3D pictures without 3D', () => {
  it('names every jar with its percentage', () => {
    const { container } = render(
      <JarShelf
        jars={[
          { id: '1', name: 'Food', percent: 103, status: 'exceeded' },
          { id: '2', name: 'Transport', percent: 71, status: 'ok' },
        ]}
      />
    );
    expect(container.querySelector('.scene')).toHaveAttribute('data-state', 'failed');
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Food103%',
      'Transport71%',
    ]);
  });

  it('links the stacks to their transactions and adds up the small categories', () => {
    const categories = [700, 600, 500, 400, 300, 200, 100, 50].map((amount, index) => ({
      id: `c${index}`,
      name: `Category ${index}`,
      icon: 'tag',
      amount,
    }));
    render(
      <MemoryRouter>
        <CategoryStacks categories={categories} from="2026-11" to="2026-12" />
      </MemoryRouter>
    );
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(6);
    expect(links[0]).toHaveAttribute(
      'href',
      '/transactions?type=expense&categoryId=c0&from=2026-11-01&to=2026-12-31'
    );
    expect(links[0]).toHaveTextContent('Rs 700');
    expect(screen.getByText('2 more').parentElement).toHaveTextContent('Rs 150');
  });
});
