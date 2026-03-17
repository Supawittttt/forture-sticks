import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const FIRST_FORTUNE_TEXT = 'รักนี้มีเฮ';

describe('App fortune flow', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('displays the fortune modal with the expected fortune after shaking', async () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();

    render(<App />);

    const shakeButton = screen.getByRole('button', { name: 'เขย่าเซียมซี' });
    await user.click(shakeButton);

    expect(shakeButton).toBeDisabled();
    expect(shakeButton).toHaveTextContent('กำลังเขย่า...');

    const modalHeading = await screen.findByRole('heading', { level: 2, name: /ใบที่/ }, { timeout: 4000 });
    expect(modalHeading).toBeInTheDocument();
    expect(screen.getByText(FIRST_FORTUNE_TEXT)).toBeInTheDocument();
    expect(shakeButton).toBeDisabled();
    expect(shakeButton).toHaveTextContent('เขย่าเซียมซี');
    expect(randomSpy).toHaveBeenCalledTimes(1);
  });

  it('ignores repeated clicks while a shake is in progress', async () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.75);
    const user = userEvent.setup();

    render(<App />);

    const shakeButton = screen.getByRole('button', { name: 'เขย่าเซียมซี' });
    await user.click(shakeButton);
    await user.click(shakeButton); // second click should be ignored while disabled

    await screen.findByRole('heading', { level: 2, name: /ใบที่/ }, { timeout: 4000 });
    expect(randomSpy).toHaveBeenCalledTimes(1);
  });

  it('closes the fortune modal and re-enables shaking', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();

    render(<App />);

    const shakeButton = screen.getByRole('button', { name: 'เขย่าเซียมซี' });
    await user.click(shakeButton);

    const closeButton = await screen.findByRole('button', { name: 'ปิด / เขย่าใหม่' }, { timeout: 4000 });
    expect(shakeButton).toBeDisabled();

    await user.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'ปิด / เขย่าใหม่' })).not.toBeInTheDocument();
    });

    expect(shakeButton).toBeEnabled();
    expect(shakeButton).toHaveTextContent('เขย่าเซียมซี');
  });
});
