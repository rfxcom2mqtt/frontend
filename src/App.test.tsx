import React from 'react';
import { render, screen } from '@testing-library/react';
import { test, expect, vi } from 'vitest';
import App from './App';
import axios from 'axios';

vi.mock('axios', () => ({
    __esModule: true,
    default: Object.assign(vi.fn().mockResolvedValue({ status: 200, data: { coordinator: { enabledProtocols: [] } } }), {
        defaults: { headers: { post: {} } },
    }),
}));

test('renders the app', () => {
    render(<App />);
    expect(screen.getByText('ControllerInfo')).toBeInTheDocument();
});
