const programs = {
    'UG': {
        'B.Tech': ['Computer Science', 'Electronics & Communication', 'Mechanical', 'Civil', 'Artificial Intelligence'],
        'BBA': ['General', 'Finance', 'Marketing', 'HR'],
        'B.Sc': ['Agriculture', 'Data Science'],
        'BCA': ['General']
    },
    'PG': {
        'M.Tech': ['Computer Science', 'VLSI Design', 'Machine Design'],
        'MBA': ['Finance', 'Marketing', 'HR', 'Business Analytics'],
        'MCA': ['General']
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const programLevel = document.getElementById('programLevel');
    const course = document.getElementById('course');
    const branch = document.getElementById('branch');
    const examDate = document.getElementById('examDate');
    const examSlot = document.getElementById('examSlot');
    const form = document.getElementById('registrationForm');
    const submitBtn = document.getElementById('submitBtn');

    // Fetch dates and slots from API
    fetch('/api/settings')
        .then(res => res.json())
        .then(data => {
            examDate.innerHTML = '<option value="">Select Exam Date</option>';
            data.dates.forEach(date => {
                examDate.innerHTML += `<option value="${date}">${date}</option>`;
            });

            examSlot.innerHTML = '<option value="">Select Exam Slot</option>';
            data.slots.forEach(slot => {
                examSlot.innerHTML += `<option value="${slot}">${slot}</option>`;
            });
        })
        .catch(err => {
            console.error('Error fetching settings:', err);
            showToast('Failed to load exam dates. Please try again later.');
            examDate.innerHTML = '<option value="">Error loading dates</option>';
            examSlot.innerHTML = '<option value="">Error loading slots</option>';
        });

    // Handle program level change
    programLevel.addEventListener('change', (e) => {
        const level = e.target.value;
        course.innerHTML = '<option value="">Select Course</option>';
        branch.innerHTML = '<option value="">Select Branch</option>';
        branch.disabled = true;

        if (level && programs[level]) {
            course.disabled = false;
            Object.keys(programs[level]).forEach(c => {
                course.innerHTML += `<option value="${c}">${c}</option>`;
            });
        } else {
            course.disabled = true;
        }
    });

    // Handle course change
    course.addEventListener('change', (e) => {
        const c = e.target.value;
        const level = programLevel.value;
        branch.innerHTML = '<option value="">Select Branch</option>';

        if (c && level && programs[level][c]) {
            branch.disabled = false;
            programs[level][c].forEach(b => {
                branch.innerHTML += `<option value="${b}">${b}</option>`;
            });
        } else {
            branch.disabled = true;
        }
    });

    // Handle form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';

        fetch('/api/registrations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
        .then(res => {
            if (!res.ok) throw new Error('Submission failed');
            return res.json();
        })
        .then(resData => {
            showToast('Registration successful!');
            form.reset();
            course.disabled = true;
            branch.disabled = true;
        })
        .catch(err => {
            console.error(err);
            showToast('Registration failed. Please try again.');
        })
        .finally(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Registration';
        });
    });
});

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
