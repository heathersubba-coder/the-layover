-- Adds the "Places to Stay" category (hotels, inns, rentals).
alter type category add value if not exists 'Places to Stay' after 'Eating';
