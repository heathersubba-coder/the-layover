-- Adds the "Highly recommend" rating, ranked between 'cantmiss' and 'iftime'.
alter type verdict add value if not exists 'recommend' before 'iftime';
