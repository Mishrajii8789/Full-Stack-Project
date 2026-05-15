import React, { useEffect, useState } from 'react';
import { getAllZones } from '../../Services/ZoneService';
import './ZonePicker.css';

export default function ZonePicker({ selectedZoneIds = [], onChange }) {
    const [zones, setZones] = useState([]);

    useEffect(() => {
        getAllZones().then(r => setZones(r.data)).catch(() => {});
    }, []);

    const toggle = (id) => {
        if (selectedZoneIds.includes(id)) {
            onChange(selectedZoneIds.filter(z => z !== id));
        } else if (selectedZoneIds.length < 3) {
            onChange([...selectedZoneIds, id]);
        }
    };

    // Group by building
    const grouped = zones.reduce((acc, z) => {
        const key = z.building || 'Other';
        if (!acc[key]) acc[key] = [];
        acc[key].push(z);
        return acc;
    }, {});

    return (
        <div className="zone-picker">
            <p className="zone-picker__hint">Select up to 3 zones where the item was lost/found</p>
            {Object.entries(grouped).map(([building, zoneList]) => (
                <div key={building} className="zone-picker__group">
                    <span className="zone-picker__group-label">{building}</span>
                    <div className="zone-picker__chips">
                        {zoneList.map(z => (
                            <button
                                key={z.id}
                                type="button"
                                className={`zone-chip ${selectedZoneIds.includes(z.id) ? 'zone-chip--active' : ''}`}
                                onClick={() => toggle(z.id)}
                            >
                                {z.zoneName}
                            </button>
                        ))}
                    </div>
                </div>
            ))}
            {selectedZoneIds.length > 0 && (
                <p className="zone-picker__selected">
                    Selected: {zones.filter(z => selectedZoneIds.includes(z.id)).map(z => z.zoneName).join(', ')}
                </p>
            )}
        </div>
    );
}
