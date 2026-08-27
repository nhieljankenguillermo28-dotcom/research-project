let students = [];
let viewLogs = [];
let activityLogs = [];

// Load data from localStorage
function loadData() {
    const savedStudents = localStorage.getItem('students');
    const savedViewLogs = localStorage.getItem('viewLogs');
    const savedActivity = localStorage.getItem('activityLogs');
    if (savedStudents) students = JSON.parse(savedStudents);
    if (savedViewLogs) viewLogs = JSON.parse(savedViewLogs);
    if (savedActivity) activityLogs = JSON.parse(savedActivity);
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('students', JSON.stringify(students));
    localStorage.setItem('viewLogs', JSON.stringify(viewLogs));
    localStorage.setItem('activityLogs', JSON.stringify(activityLogs));
}

// Add activity log
function addActivity(message) {
    const now = new Date();
    activityLogs.unshift({
        message: message,
        time: now.toLocaleString()
    });
    if (activityLogs.length > 50) activityLogs.pop();
    saveData();
}

// Show section
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.getElementById(sectionId).style.display = 'block';
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    event.target.classList.add('active');

    const titles = {
        'dashboard': 'Dashboard',
        'add-student': 'Add Student',
        'grades': 'Input Grades',
        'pathways': 'Pathways',
        'view-log': 'View Logs'
    };
    document.getElementById('page-title').textContent = titles[sectionId];

    if (sectionId === 'grades') populateStudentDropdown();
    if (sectionId === 'pathways') displayPathways();
    if (sectionId === 'view-log') displayViewLogs();
    if (sectionId === 'dashboard') updateStats();
}

// Filter by pathway
function filterPathway(pathway) {
    showSection('pathways');
    displayPathways(pathway);
}

// Add student
document.getElementById('studentForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const student = {
        id: Date.now(),
        name: document.getElementById('studentName').value,
        lrn: document.getElementById('studentLRN').value,
        section: document.getElementById('studentSection').value,
        pathway: document.getElementById('studentPathway').value,
        guardianName: document.getElementById('guardianName').value,
        guardianEmail: document.getElementById('guardianEmail').value,
        grades: { quiz: 0, assignment: 0, project: 0, exam: 0 },
        grade: '11'
    };

    students.push(student);
    addActivity(`Added student: ${student.name} (${student.pathway.toUpperCase()})`);
    saveData();
    this.reset();
    updateStats();
    alert('Student added successfully!');
});

// Populate student dropdown
function populateStudentDropdown() {
    const select = document.getElementById('gradeStudent');
    select.innerHTML = '<option value="">Select Student</option>';
    students.forEach(s => {
        select.innerHTML += `<option value="${s.id}">${s.name} - ${s.pathway.toUpperCase()}</option>`;
    });
}

// Show grade inputs when student selected
document.getElementById('gradeStudent').addEventListener('change', function() {
    const gradeInputs = document.getElementById('gradeInputs');
    if (this.value) {
        gradeInputs.style.display = 'block';
        const student = students.find(s => s.id == this.value);
        if (student) {
            document.getElementById('quiz').value = student.grades.quiz || '';
            document.getElementById('assignment').value = student.grades.assignment || '';
            document.getElementById('project').value = student.grades.project || '';
            document.getElementById('exam').value = student.grades.exam || '';
        }
    } else {
        gradeInputs.style.display = 'none';
    }
});

// Save grades
function saveGrades() {
    const studentId = document.getElementById('gradeStudent').value;
    if (!studentId) {
        alert('Please select a student!');
        return;
    }

    const student = students.find(s => s.id == studentId);
    if (student) {
        student.grades = {
            quiz: parseInt(document.getElementById('quiz').value) || 0,
            assignment: parseInt(document.getElementById('assignment').value) || 0,
            project: parseInt(document.getElementById('project').value) || 0,
            exam: parseInt(document.getElementById('exam').value) || 0
        };
        addActivity(`Updated grades for: ${student.name}`);
        saveData();
        alert('Grades saved successfully!');
    }
}

// Display pathways
function displayPathways(filter = 'all') {
    const pathways = ['medscie', 'css', 'programming', 'engineering'];
    pathways.forEach(p => {
        const list = document.getElementById(p + 'List') || document.getElementById(p.replace('medscie', 'medscie') + 'List');
        const filtered = students.filter(s => s.pathway === p);
        if (list) {
            list.innerHTML = filtered.length > 0
                ? filtered.map(s => `
                    <div class="student-item" onclick="viewStudentGrades(${s.id})">
                        <span class="name">${s.name}</span>
                        <span class="section">${s.section}</span>
                    </div>
                `).join('')
                : '<p class="no-data">No students</p>';
        }
    });
}

// View student grades
function viewStudentGrades(studentId) {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    document.getElementById('modalStudentName').textContent = student.name + ' - Grades';
    const grades = student.grades;
    const average = ((grades.quiz + grades.assignment + grades.project + grades.exam) / 4).toFixed(1);

    document.getElementById('modalGrades').innerHTML = `
        <div class="grade-row">
            <span class="grade-label">LRN</span>
            <span class="grade-value">${student.lrn}</span>
        </div>
        <div class="grade-row">
            <span class="grade-label">Section</span>
            <span class="grade-value">${student.section}</span>
        </div>
        <div class="grade-row">
            <span class="grade-label">Pathway</span>
            <span class="grade-value">${student.pathway.toUpperCase()}</span>
        </div>
        <div class="grade-row">
            <span class="grade-label">Quiz</span>
            <span class="grade-value">${grades.quiz}</span>
        </div>
        <div class="grade-row">
            <span class="grade-label">Assignment</span>
            <span class="grade-value">${grades.assignment}</span>
        </div>
        <div class="grade-row">
            <span class="grade-label">Project</span>
            <span class="grade-value">${grades.project}</span>
        </div>
        <div class="grade-row">
            <span class="grade-label">Exam</span>
            <span class="grade-value">${grades.exam}</span>
        </div>
        <div class="average-grade">
            <h4>Average</h4>
            <p>${average}</p>
        </div>
    `;
    document.getElementById('gradesModal').style.display = 'flex';
}

// Close modal
function closeModal() {
    document.getElementById('gradesModal').style.display = 'none';
}

// Guardian view
function guardianView() {
    const code = document.getElementById('guardianCode').value.trim();
    if (!code) {
        alert('Please enter the student LRN as access code!');
        return;
    }

    const student = students.find(s => s.lrn === code);
    if (!student) {
        alert('Invalid access code! No student found with this LRN.');
        return;
    }

    // Log the view
    const now = new Date();
    viewLogs.unshift({
        studentName: student.name,
        studentLRN: student.lrn,
        pathway: student.pathway,
        viewedBy: student.guardianName || 'Guardian',
        time: now.toLocaleString()
    });
    addActivity(`Guardian viewed grades for: ${student.name}`);
    saveData();

    // Show grades
    viewStudentGrades(student.id);
    displayViewLogs();
}

// Display view logs
function displayViewLogs() {
    const logList = document.getElementById('viewLogList');
    if (viewLogs.length === 0) {
        logList.innerHTML = '<p class="no-data">No view logs yet.</p>';
        return;
    }
    logList.innerHTML = viewLogs.map(log => `
        <div class="log-item">
            <div class="log-info">
                <strong>${log.viewedBy}</strong> viewed grades of <strong>${log.studentName}</strong> (${log.pathway.toUpperCase()})
            </div>
            <div class="log-time">${log.time}</div>
        </div>
    `).join('');
}

// Update stats
function updateStats() {
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('medScieCount').textContent = students.filter(s => s.pathway === 'medscie').length;
    document.getElementById('cssCount').textContent = students.filter(s => s.pathway === 'css').length;
    document.getElementById('progCount').textContent = students.filter(s => s.pathway === 'programming').length;
    document.getElementById('engCount').textContent = students.filter(s => s.pathway === 'engineering').length;
    document.getElementById('viewCount').textContent = viewLogs.length;

    // Activity log
    const activityLog = document.getElementById('activityLog');
    if (activityLogs.length === 0) {
        activityLog.innerHTML = '<p class="no-data">No activity yet.</p>';
    } else {
        activityLog.innerHTML = activityLogs.slice(0, 10).map(log => `
            <div class="activity-item">
                <span>${log.message}</span>
                <span class="activity-time">${log.time}</span>
            </div>
        `).join('');
    }
}

// Initialize
loadData();
updateStats();

// Login functions
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const user = document.getElementById('loginUser').value;
    const pass = document.getElementById('loginPass').value;

    if (user === 'admin' && pass === 'admin') {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('mainApp').style.display = 'flex';
        document.querySelector('.user-info span').textContent = 'Adviser';
    } else {
        alert('Invalid credentials! Use admin/admin');
    }
});

function startViewing() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('mainApp').style.display = 'flex';
    document.querySelector('.user-info span').textContent = 'Guest';

    // Hide admin-only sections
    document.querySelector('a[onclick="showSection(\'add-student\')"]').style.display = 'none';
    document.querySelector('a[onclick="showSection(\'grades\')"]').style.display = 'none';
}
