-- Campus Pulse - Realistic Sample Data
-- Default Credentials (for demonstration):
--   Admin:   admin@campuspulse.edu   / Admin@123
--   Student: aarav.sharma@campus.edu / Student@123 (and other sample students below)
-- IMPORTANT: Change the default administrator password immediately in production.

USE campus_pulse_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE votes;
TRUNCATE TABLE poll_options;
TRUNCATE TABLE polls;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Sample Users (1 Admin + 10 Students across departments)
INSERT INTO users (user_id, full_name, email, student_id, department, year_of_study, password_hash, role, account_status, created_at) VALUES
(1,  'Dr. Priya Nair',       'admin@campuspulse.edu',     'ADMIN-001', 'Administration',        'Faculty/Admin', '$2a$10$Px.7CvL6k52fXCHOLgIuVOE6N9YMQnODZ1WnvSXpHXkIkyk7kaEHa', 'ADMIN',   'ACTIVE', DATE_SUB(NOW(), INTERVAL 30 DAY)),
(2,  'Aarav Sharma',         'aarav.sharma@campus.edu',   'CS2024001', 'Computer Science',      '3rd Year',      '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 25 DAY)),
(3,  'Ananya Verma',         'ananya.verma@campus.edu',   'CS2024014', 'Computer Science',      '2nd Year',      '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 24 DAY)),
(4,  'Rohan Kulkarni',       'rohan.k@campus.edu',        'EC2023008', 'Electronics',           '4th Year',      '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 22 DAY)),
(5,  'Meera Krishnan',       'meera.k@campus.edu',        'EC2024021', 'Electronics',           '2nd Year',      '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 20 DAY)),
(6,  'Kabir Patel',          'kabir.patel@campus.edu',    'ME2023012', 'Mechanical',            '4th Year',      '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 18 DAY)),
(7,  'Sneha Reddy',          'sneha.reddy@campus.edu',    'BT2025005', 'Biotechnology',         '1st Year',      '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 15 DAY)),
(8,  'Vikramaditya Joshi',   'vikram.joshi@campus.edu',   'CE2024019', 'Civil Engineering',     '3rd Year',      '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 14 DAY)),
(9,  'Ishita Deshmukh',      'ishita.d@campus.edu',       'BA2024007', 'Business Administration','3rd Year',     '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 12 DAY)),
(10, 'Aditya Menon',         'aditya.menon@campus.edu',   'CS2025033', 'Computer Science',      '1st Year',      '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 10 DAY)),
(11, 'Diya Chatterjee',      'diya.c@campus.edu',         'BA2025011', 'Business Administration','1st Year',     '$2a$10$o/kgUWbqdSz3nA3IkWPqsOFD2NcUGcsAT.vOooaza5z26gsDEEZbO', 'STUDENT', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 8 DAY));

-- 2. Sample Polls
INSERT INTO polls (poll_id, title, description, category, created_by, start_date, end_date, status, allow_live_results, allow_vote_change, created_at) VALUES
(1, 'Which campus event should be organized next?',
    'The Student Council is finalizing the flagship spring semester event. Vote for the event you would be most excited to attend and participate in.',
    'Events', 1, DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_ADD(NOW(), INTERVAL 14 DAY), 'ACTIVE', TRUE, FALSE, DATE_SUB(NOW(), INTERVAL 6 DAY)),

(2, 'What improvement would you prioritize on campus?',
    'Campus Infrastructure Committee is allocating Q2 student welfare funds. Help us identify the highest-impact upgrade for daily student life.',
    'Campus Life', 1, DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_ADD(NOW(), INTERVAL 12 DAY), 'ACTIVE', TRUE, FALSE, DATE_SUB(NOW(), INTERVAL 5 DAY)),

(3, 'Which programming language should be included in additional workshops?',
    'The Coding Club and Department of Computer Science are launching hands-on weekend bootcamps. Pick the stack you want to master next.',
    'Technology', 1, DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_ADD(NOW(), INTERVAL 10 DAY), 'ACTIVE', TRUE, TRUE, DATE_SUB(NOW(), INTERVAL 4 DAY)),

(4, 'Which type of extracurricular activity interests you most?',
    'Help the Student Affairs office balance funding and club spaces across campus organizations for the upcoming academic term.',
    'Student Activities', 1, DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_ADD(NOW(), INTERVAL 18 DAY), 'ACTIVE', TRUE, FALSE, DATE_SUB(NOW(), INTERVAL 3 DAY)),

(5, 'Preferred schedule format for mid-semester academic review sessions?',
    'Academic Senate is evaluating flexible revision formats before mid-terms. Results will remain hidden until voting closes to avoid bandwagon bias.',
    'Academics', 1, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 8 DAY), 'ACTIVE', FALSE, FALSE, DATE_SUB(NOW(), INTERVAL 2 DAY)),

(6, 'Inter-Departmental Sports League: Primary Weekend Sport?',
    'Voting for the inaugural inter-departmental floodlight tournament has concluded. Final schedule has been published based on student consensus.',
    'Sports', 1, DATE_SUB(NOW(), INTERVAL 18 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), 'CLOSED', TRUE, FALSE, DATE_SUB(NOW(), INTERVAL 18 DAY));

-- 3. Sample Poll Options
INSERT INTO poll_options (option_id, poll_id, option_text) VALUES
-- Poll 1
(1, 1, 'Tech Fest'),
(2, 1, 'Cultural Fest'),
(3, 1, 'Sports Tournament'),
(4, 1, 'Gaming Competition'),
-- Poll 2
(5, 2, 'Better Wi-Fi'),
(6, 2, 'Improved Library'),
(7, 2, 'Better Canteen'),
(8, 2, 'More Parking Facilities'),
-- Poll 3
(9,  3, 'Python'),
(10, 3, 'Java'),
(11, 3, 'C++'),
(12, 3, 'JavaScript'),
-- Poll 4
(13, 4, 'Sports'),
(14, 4, 'Technical Clubs'),
(15, 4, 'Cultural Activities'),
(16, 4, 'Entrepreneurship'),
-- Poll 5
(17, 5, 'Live Hybrid Lectures'),
(18, 5, 'Recorded Video Modules'),
(19, 5, 'Small-Group Peer Clinics'),
(20, 5, 'Weekend Mock Exams'),
-- Poll 6
(21, 6, 'Cricket'),
(22, 6, 'Football'),
(23, 6, 'Basketball'),
(24, 6, 'Badminton');

-- 4. Sample Votes (Spread across past 7 days for realistic trends & analytics)
INSERT INTO votes (poll_id, option_id, user_id, voted_at) VALUES
-- Poll 1 votes (9 votes)
(1, 1, 2,  DATE_SUB(NOW(), INTERVAL 5 DAY)),
(1, 2, 3,  DATE_SUB(NOW(), INTERVAL 5 DAY)),
(1, 1, 4,  DATE_SUB(NOW(), INTERVAL 4 DAY)),
(1, 4, 5,  DATE_SUB(NOW(), INTERVAL 4 DAY)),
(1, 1, 6,  DATE_SUB(NOW(), INTERVAL 3 DAY)),
(1, 2, 7,  DATE_SUB(NOW(), INTERVAL 3 DAY)),
(1, 3, 8,  DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 2, 9,  DATE_SUB(NOW(), INTERVAL 1 DAY)),
(1, 1, 10, DATE_SUB(NOW(), INTERVAL 12 HOUR)),

-- Poll 2 votes (8 votes; leave user 2 unvoted on Poll 3/4/5 so demo student can vote!)
(2, 5, 2,  DATE_SUB(NOW(), INTERVAL 4 DAY)),
(2, 5, 3,  DATE_SUB(NOW(), INTERVAL 4 DAY)),
(2, 6, 4,  DATE_SUB(NOW(), INTERVAL 3 DAY)),
(2, 5, 5,  DATE_SUB(NOW(), INTERVAL 3 DAY)),
(2, 7, 6,  DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 5, 8,  DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 6, 9,  DATE_SUB(NOW(), INTERVAL 1 DAY)),
(2, 7, 11, DATE_SUB(NOW(), INTERVAL 6 HOUR)),

-- Poll 3 votes (7 votes; user 2 has NOT voted yet)
(3, 9,  3,  DATE_SUB(NOW(), INTERVAL 3 DAY)),
(3, 12, 4,  DATE_SUB(NOW(), INTERVAL 3 DAY)),
(3, 9,  5,  DATE_SUB(NOW(), INTERVAL 2 DAY)),
(3, 10, 6,  DATE_SUB(NOW(), INTERVAL 2 DAY)),
(3, 9,  7,  DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 12, 8,  DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 9,  10, DATE_SUB(NOW(), INTERVAL 4 HOUR)),

-- Poll 4 votes (6 votes; user 2 has NOT voted yet)
(4, 14, 3,  DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 14, 4,  DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 16, 5,  DATE_SUB(NOW(), INTERVAL 1 DAY)),
(4, 13, 6,  DATE_SUB(NOW(), INTERVAL 1 DAY)),
(4, 15, 9,  DATE_SUB(NOW(), INTERVAL 10 HOUR)),
(4, 16, 11, DATE_SUB(NOW(), INTERVAL 3 HOUR)),

-- Poll 5 votes (5 votes; live results hidden!)
(5, 17, 3,  DATE_SUB(NOW(), INTERVAL 1 DAY)),
(5, 19, 4,  DATE_SUB(NOW(), INTERVAL 1 DAY)),
(5, 17, 5,  DATE_SUB(NOW(), INTERVAL 18 HOUR)),
(5, 18, 8,  DATE_SUB(NOW(), INTERVAL 9 HOUR)),
(5, 19, 9,  DATE_SUB(NOW(), INTERVAL 2 HOUR)),

-- Poll 6 votes (Closed poll - 9 votes)
(6, 22, 2,  DATE_SUB(NOW(), INTERVAL 15 DAY)),
(6, 21, 3,  DATE_SUB(NOW(), INTERVAL 14 DAY)),
(6, 22, 4,  DATE_SUB(NOW(), INTERVAL 12 DAY)),
(6, 24, 5,  DATE_SUB(NOW(), INTERVAL 11 DAY)),
(6, 21, 6,  DATE_SUB(NOW(), INTERVAL 10 DAY)),
(6, 22, 7,  DATE_SUB(NOW(), INTERVAL 9 DAY)),
(6, 23, 8,  DATE_SUB(NOW(), INTERVAL 7 DAY)),
(6, 22, 9,  DATE_SUB(NOW(), INTERVAL 5 DAY)),
(6, 21, 10, DATE_SUB(NOW(), INTERVAL 4 DAY));
