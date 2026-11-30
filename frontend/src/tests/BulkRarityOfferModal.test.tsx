import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BulkRarityOfferModal } from '../components/Admin/BulkRarityOfferModal';
import * as api from '../utils/api';

jest.mock('../utils/api', () => ({
  adminApplyDiscountByRarity: jest.fn(),
  adminClearDiscountByRarity: jest.fn(),
  fetchDistinctRarities: jest.fn(),
  fetchDistinctCardTypes: jest.fn(),
}));

describe('BulkRarityOfferModal (Global Cyber Monday support)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (api.fetchDistinctRarities as jest.Mock).mockResolvedValue(['common', 'rare', 'mythic']);
    (api.fetchDistinctCardTypes as jest.Mock).mockResolvedValue(['Creature', 'Instant', 'Land']);
    (api.adminApplyDiscountByRarity as jest.Mock).mockResolvedValue({ success: true, updated_count: 150 });
    (api.adminClearDiscountByRarity as jest.Mock).mockResolvedValue({ success: true, updated_count: 150 });
    window.confirm = jest.fn(() => true);
    window.alert = jest.fn();
  });

  test('allows applying and clearing a global discount when both Rarity and Type are ALL', async () => {
    const onSuccess = jest.fn();
    const onClose = jest.fn();

    render(
      <BulkRarityOfferModal
        isOpen={true}
        onClose={onClose}
        onSuccess={onSuccess}
        gameCode="MTG"
      />
    );

    await waitFor(() => {
      expect(api.fetchDistinctRarities).toHaveBeenCalledWith('MTG');
    });

    // Global warning appears by default when both dropdowns are ALL
    expect(screen.getByTestId('global-discount-warning')).toHaveTextContent(/Descuento global/i);

    const clearBtn = screen.getByRole('button', { name: /Quitar Descuentos/i });
    await waitFor(() => {
      expect(clearBtn).not.toBeDisabled();
    });

    // Set 25% discount and verify Apply button is enabled even with ALL/ALL
    const pctInput = screen.getByRole('spinbutton');
    fireEvent.change(pctInput, { target: { value: '25' } });

    const applyBtn = screen.getByRole('button', { name: /Aplicar 25%/i });
    expect(applyBtn).not.toBeDisabled();

    fireEvent.click(applyBtn);

    await waitFor(() => {
      expect(window.confirm).toHaveBeenCalled();
      expect(api.adminApplyDiscountByRarity).toHaveBeenCalledWith(
        null,
        25,
        null,
        false,
        false,
        'MTG',
        null
      );
      expect(onSuccess).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });

    // Clear global discounts
    fireEvent.click(clearBtn);
    await waitFor(() => {
      expect(api.adminClearDiscountByRarity).toHaveBeenCalledWith(null, 'MTG', null);
    });
  });
});
