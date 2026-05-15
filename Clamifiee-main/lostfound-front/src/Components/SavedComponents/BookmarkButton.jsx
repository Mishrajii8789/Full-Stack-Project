import React, { useEffect, useState } from 'react';
import { addBookmark, removeFoundBookmark, removeLostBookmark, checkFoundBookmark } from '../../Services/SavedSearchService';
import './BookmarkButton.css';

export default function BookmarkButton({ item, itemType }) {
    const [bookmarked, setBookmarked] = useState(false);
    const [loading, setLoading]       = useState(false);

    const itemId = itemType === 'FOUND' ? item.foundItemId : item.lostItemId;
    const itemName = itemType === 'FOUND' ? item.foundItemName : item.lostItemName;

    useEffect(() => {
        if (itemType === 'FOUND' && itemId) {
            checkFoundBookmark(itemId)
                .then(r => setBookmarked(r.data.bookmarked))
                .catch(() => {});
        }
    }, [itemId, itemType]);

    const toggle = async (e) => {
        e.stopPropagation();
        setLoading(true);
        try {
            if (bookmarked) {
                if (itemType === 'FOUND') await removeFoundBookmark(itemId);
                else await removeLostBookmark(itemId);
                setBookmarked(false);
            } else {
                await addBookmark({
                    itemType,
                    foundItemId: itemType === 'FOUND' ? itemId : null,
                    lostItemId:  itemType === 'LOST'  ? itemId : null,
                    itemName,
                });
                setBookmarked(true);
            }
        } catch {}
        finally { setLoading(false); }
    };

    return (
        <button
            className={`bookmark-btn ${bookmarked ? 'bookmark-btn--active' : ''}`}
            onClick={toggle}
            disabled={loading}
            title={bookmarked ? 'Remove bookmark' : 'Bookmark this item'}
        >
            {bookmarked ? '🔖' : '🏷️'}
        </button>
    );
}
