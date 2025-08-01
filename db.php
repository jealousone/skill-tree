<?php
$db = new SQLite3('skills.db');

$db->exec('CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    icon_url TEXT,
    status TEXT DEFAULT "unlocked",
    x INTEGER NOT NULL,
    y INTEGER NOT NULL,
    parent_id INTEGER,
    exp_value INTEGER NOT NULL,
    repetitions_required INTEGER DEFAULT 0,
    repetitions_completed INTEGER DEFAULT 0,
    page_id INTEGER DEFAULT 1
)');

$db->exec('CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY DEFAULT 1,
    current_level INTEGER DEFAULT 1,
    current_exp INTEGER DEFAULT 0,
    exp_to_next_level INTEGER DEFAULT 10,
    CONSTRAINT one_row CHECK (id = 1)
)');

$db->exec('CREATE TABLE IF NOT EXISTS pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    icon_url TEXT
)');?>