
document.addEventListener('DOMContentLoaded', function () {
    wireFormSubmitHandlers();
    wirePasswordConfirmation();
    wireEvidenceLiveFeedback();
    autoDismissAlerts();
});

function wireFormSubmitHandlers() {
    var forms = document.querySelectorAll('form[novalidate]');

    forms.forEach(function (form) {
        form.addEventListener('submit', function (event) {

            // (a) Native/Bootstrap validation first
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
                form.classList.add('was-validated');
                return;
            }
            form.classList.add('was-validated');

            // (b) Evidence file checks -- only present on submit_report.php
            var evidenceInput = form.querySelector('#evidence');
            if (evidenceInput && !validateEvidenceFiles(evidenceInput)) {
                event.preventDefault();
                return;
            }

            // (c) Verify / reject confirmation -- only present on verify_report.php
            var decisionInput = form.querySelector('input[name="decision"]:checked');
            if (decisionInput) {
                var actionWord = decisionInput.value === 'Rejected' ? 'reject' : 'verify';
                var confirmed = window.confirm(
                    'Are you sure you want to ' + actionWord + ' this report? This action cannot be undone.'
                );
                if (!confirmed) {
                    event.preventDefault();
                    return;
                }
            }

            // (d) Investigation "Resolved" confirmation -- only present on investigation.php
            var statusSelect = form.querySelector('select[name="status"]');
            if (statusSelect && form.method.toLowerCase() === 'post' && statusSelect.value === 'Resolved') {
                var confirmedResolve = window.confirm(
                    'Mark this case as Resolved? This will close the investigation.'
                );
                if (!confirmedResolve) {
                    event.preventDefault();
                    return;
                }
            }
        });
    });
}

/* ============================================================
   2. Evidence file validation (client-side pre-check only)
   ============================================================ */
var EVIDENCE_MAX_FILES = 5;
var EVIDENCE_MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
var EVIDENCE_ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'pdf'];

function validateEvidenceFiles(input) {
    clearFieldError(input);
    var files = input.files;

    if (!files || files.length === 0) {
        return true; // evidence is optional
    }

    if (files.length > EVIDENCE_MAX_FILES) {
        showFieldError(input, 'You can upload up to ' + EVIDENCE_MAX_FILES + ' evidence files per report.');
        return false;
    }

    for (var i = 0; i < files.length; i++) {
        var file = files[i];
        var parts = file.name.split('.');
        var extension = parts.length > 1 ? parts.pop().toLowerCase() : '';

        if (EVIDENCE_ALLOWED_EXTENSIONS.indexOf(extension) === -1) {
            showFieldError(input, '"' + file.name + '" is not an allowed file type. Use JPG, JPEG, PNG, or PDF.');
            return false;
        }

        if (file.size > EVIDENCE_MAX_SIZE_BYTES) {
            showFieldError(input, '"' + file.name + '" is larger than the 5 MB limit.');
            return false;
        }
    }

    return true;
}

function wireEvidenceLiveFeedback() {
    var evidenceInput = document.getElementById('evidence');
    if (!evidenceInput) {
        return;
    }
    evidenceInput.addEventListener('change', function () {
        validateEvidenceFiles(evidenceInput);
    });
}

/* ============================================================
   3. Live "passwords match" feedback
   ============================================================ */
function wirePasswordConfirmation() {
    var confirmField = document.getElementById('confirm_password');
    if (!confirmField) {
        return;
    }

    var passwordField = document.getElementById('password') || document.getElementById('new_password');
    if (!passwordField) {
        return;
    }

    function checkMatch() {
        if (confirmField.value === '') {
            confirmField.setCustomValidity('');
            clearFieldError(confirmField);
            return;
        }
        if (confirmField.value !== passwordField.value) {
            confirmField.setCustomValidity('Passwords do not match.');
            showFieldError(confirmField, 'Passwords do not match.');
        } else {
            confirmField.setCustomValidity('');
            clearFieldError(confirmField);
        }
    }

    passwordField.addEventListener('input', checkMatch);
    confirmField.addEventListener('input', checkMatch);
}

/* ============================================================
   4. Small shared helpers for inline field error messages
   ============================================================ */
function showFieldError(input, message) {
    clearFieldError(input);
    input.classList.add('is-invalid');

    var errorEl = document.createElement('div');
    errorEl.className = 'text-danger small mt-1';
    errorEl.setAttribute('data-js-error', 'true');
    errorEl.textContent = message;
    input.insertAdjacentElement('afterend', errorEl);
}

function clearFieldError(input) {
    input.classList.remove('is-invalid');
    var next = input.nextElementSibling;
    if (next && next.hasAttribute('data-js-error')) {
        next.remove();
    }
}

/* ============================================================
   5. Auto-dismiss flash messages after a short delay
   ============================================================ */
function autoDismissAlerts() {
    if (typeof bootstrap === 'undefined' || !bootstrap.Alert) {
        return;
    }

    var alerts = document.querySelectorAll('.alert.alert-dismissible');
    alerts.forEach(function (alertEl) {
        setTimeout(function () {
            var instance = bootstrap.Alert.getOrCreateInstance(alertEl);
            instance.close();
        }, 6000);
    });
}