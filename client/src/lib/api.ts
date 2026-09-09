const API_BASE = 'http://localhost:4000';

export interface DbAsset {
  asset_id: string;
  asset_tag: string;
  engine_serial_no: string;
  kva_rating: number;
  status: string;
  current_run_hours: number;
  last_major_service_hours: number;
  next_4000h_service_hours: number;
  current_location_lat?: number;
  current_location_lng?: number;
  updated_at: string;
}

export const api = {
  async getFleet(): Promise<DbAsset[]> {
    const res = await fetch(`${API_BASE}/fleet`);
    if (!res.ok) throw new Error('Failed to fetch fleet from database');
    return res.json();
  },

  async updateHours(assetId: string, hours: number): Promise<DbAsset> {
    const res = await fetch(`${API_BASE}/fleet/${assetId}/hours`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hours }),
    });
    if (!res.ok) throw new Error('Failed to update meter reading');
    return res.json();
  },

  async createAsset(asset: Partial<DbAsset>): Promise<DbAsset> {
    const res = await fetch(`${API_BASE}/fleet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(asset),
    });
    if (!res.ok) throw new Error('Failed to register new asset');
    return res.json();
  },
};