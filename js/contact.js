/* =========================================================
   CONTACT FORM
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector(".contact-form");

    if (!form) {
        return;
    }

    const nameInput = document.querySelector("#contact-name");
    const emailInput = document.querySelector("#contact-email");
    const projectTypeInput = document.querySelector("#contact-project-type");
    const messageInput = document.querySelector("#contact-message");

    const nameError = document.querySelector("#contact-name-error");
    const emailError = document.querySelector("#contact-email-error");
    const projectTypeError = document.querySelector("#contact-project-type-error");
    const messageError = document.querySelector("#contact-message-error");

    const statusMessage = form.querySelector(".contact-form__status");
    const submitButton = form.querySelector(".contact-form__submit");

    const honeypotInput = form.querySelector('[name="_gotcha"]');
    const endpoint = form.getAttribute("action");

    const validatedInputs = [
        nameInput,
        emailInput,
        projectTypeInput,
        messageInput
    ];

    /*
     * ---------------------------------------------------------
     * VALIDATION
     * ---------------------------------------------------------
     */

    function validateName() {
        const value = nameInput.value.trim();

        if (!value) {
            showError(
                nameInput,
                nameError,
                "Introduce tu nombre."
            );

            return false;
        }

        if (value.length < 2) {
            showError(
                nameInput,
                nameError,
                "Introduce un nombre válido."
            );

            return false;
        }

        clearError(nameInput, nameError);

        return true;
    }


    function validateEmail() {
        const value = emailInput.value.trim();

        if (!value) {
            showError(
                emailInput,
                emailError,
                "Introduce tu correo electrónico."
            );

            return false;
        }

        const emailTypeValidator = document.createElement("input");
        emailTypeValidator.type = "email";
        emailTypeValidator.value = value;

        if (emailTypeValidator.validity.typeMismatch) {
            showError(
                emailInput,
                emailError,
                "Introduce un correo electrónico válido."
            );

            return false;
        }

        clearError(emailInput, emailError);

        return true;
    }


    function validateProjectType() {
        if (!projectTypeInput.value) {
            showError(
                projectTypeInput,
                projectTypeError,
                "Selecciona el tipo de proyecto."
            );

            return false;
        }

        clearError(projectTypeInput, projectTypeError);

        return true;
    }


    function validateMessage() {
        const value = messageInput.value.trim();

        if (!value) {
            showError(
                messageInput,
                messageError,
                "Cuéntame brevemente sobre tu proyecto."
            );

            return false;
        }

        if (value.length < 20) {
            showError(
                messageInput,
                messageError,
                "Escribe al menos 20 caracteres para conocer mejor tu proyecto."
            );

            return false;
        }

        clearError(messageInput, messageError);

        return true;
    }


    /*
     * ---------------------------------------------------------
     * ERROR STATE
     * ---------------------------------------------------------
     */

    function showError(input, errorElement, message) {
        const field = input.closest(".contact-form__field");

        if (!field) {
            return;
        }

        field.classList.add("is-error");
        field.classList.remove("is-valid");

        input.setAttribute("aria-invalid", "true");

        errorElement.textContent = message;
        errorElement.hidden = false;
    }


    function clearError(input, errorElement) {
        const field = input.closest(".contact-form__field");

        if (!field) {
            return;
        }

        field.classList.remove("is-error");
        field.classList.add("is-valid");

        input.setAttribute("aria-invalid", "false");

        errorElement.textContent = "";
        errorElement.hidden = true;
    }


    function resetFieldStates() {
        form.querySelectorAll(".contact-form__field").forEach((field) => {
            field.classList.remove("is-valid", "is-error");
        });

        validatedInputs.forEach((input) => {
            input.setAttribute("aria-invalid", "false");
        });
    }


    /*
     * ---------------------------------------------------------
     * STATUS MESSAGE
     * ---------------------------------------------------------
     */

    function showStatus(message, type = "") {
        if (!statusMessage) {
            return;
        }

        statusMessage.textContent = message;

        statusMessage.classList.remove("is-success", "is-error");

        if (type) {
            statusMessage.classList.add(type);
        }

        statusMessage.hidden = false;

        /*
         * Al deshabilitar los campos durante el envío, el foco
         * se pierde. Lo devolvemos al mensaje de estado para que
         * quien usa teclado o lector de pantalla sepa qué ocurrió.
         */
        statusMessage.setAttribute("tabindex", "-1");
        statusMessage.focus();
    }


    function clearStatus() {
        if (!statusMessage) {
            return;
        }

        statusMessage.textContent = "";

        statusMessage.classList.remove("is-success", "is-error");

        statusMessage.hidden = true;
    }


    function clearSubmissionDiagnostics() {
        delete form.dataset.submissionErrorType;
        delete form.dataset.submissionErrorStatus;
    }


    function recordSubmissionDiagnostics(error) {
        form.dataset.submissionErrorType = error.type || "unexpected";

        if (error.status) {
            form.dataset.submissionErrorStatus = String(error.status);
        } else {
            delete form.dataset.submissionErrorStatus;
        }
    }


    /*
     * ---------------------------------------------------------
     * LOADING STATE
     * ---------------------------------------------------------
     */

    function setLoadingState(isLoading) {
        form.querySelectorAll("input, select, textarea").forEach((field) => {
            field.disabled = isLoading;
        });

        if (isLoading) {
            form.classList.add("is-loading");

            submitButton.disabled = true;

            submitButton.setAttribute(
                "aria-busy",
                "true"
            );

            submitButton.dataset.originalText =
                submitButton.textContent;

            submitButton.textContent =
                "Enviando...";
        } else {
            form.classList.remove("is-loading");

            submitButton.disabled = false;

            submitButton.setAttribute(
                "aria-busy",
                "false"
            );

            submitButton.textContent =
                submitButton.dataset.originalText ||
                "Enviar solicitud";
        }
    }


    /*
     * ---------------------------------------------------------
     * SUBMISSION RESULT
     * ---------------------------------------------------------
     */

    function handleSuccess() {
        setLoadingState(false);
        clearSubmissionDiagnostics();

        form.reset();
        resetFieldStates();

        showStatus(
            "¡Gracias! Recibí tu solicitud y te responderé muy pronto.",
            "is-success"
        );
    }


    function showSubmissionError() {
        setLoadingState(false);

        showStatus(
            "No pudimos enviar tu solicitud. Inténtalo de nuevo. Conservamos tus datos.",
            "is-error"
        );
    }


    /*
     * ---------------------------------------------------------
     * FORM SUBMIT
     * ---------------------------------------------------------
     */

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (form.classList.contains("is-loading")) {
            return;
        }

        clearStatus();
        clearSubmissionDiagnostics();

        messageInput.value = messageInput.value.trim();

        const validations = [
            { isValid: validateName(), input: nameInput },
            { isValid: validateEmail(), input: emailInput },
            { isValid: validateProjectType(), input: projectTypeInput },
            { isValid: validateMessage(), input: messageInput }
        ];

        const firstInvalid = validations.find(
            (validation) => !validation.isValid
        );

        if (firstInvalid) {
            firstInvalid.input.focus();

            return;
        }

        nameInput.value = nameInput.value.trim();
        emailInput.value = emailInput.value.trim();
        messageInput.value = messageInput.value.trim();

        /*
         * Honeypot: si un bot rellenó el campo oculto, simulamos
         * éxito y no enviamos nada. Así el bot no sabe que fue
         * detectado.
         */
        if (honeypotInput && honeypotInput.value) {
            handleSuccess();

            return;
        }

        /*
         * IMPORTANTE: FormData se crea ANTES de setLoadingState(true),
         * porque los campos deshabilitados no se incluyen en el envío.
         * FormData incluye automáticamente _gotcha y todos los campos
         * con atributo name.
         */
        const formData = new FormData(form);

        setLoadingState(true);

        try {
            if (!endpoint) {
                const configurationError = new Error(
                    "El formulario no tiene atributo action."
                );
                configurationError.type = "configuration";
                throw configurationError;
            }

            let response;

            try {
                response = await fetch(endpoint, {
                    method: "POST",
                    body: formData,
                    headers: {
                        Accept: "application/json"
                    }
                });
            } catch {
                const submissionError = new Error("Falló la conexión con el servicio.");
                submissionError.type = "network";
                throw submissionError;
            }

            /*
             * fetch solo lanza error en fallos de red. Si Formspree
             * responde 4xx o 5xx hay que comprobarlo manualmente.
             */
            if (!response.ok) {
                const httpError = new Error("El servicio rechazó el envío.");
                httpError.type = "http";
                httpError.status = response.status;
                throw httpError;
            }

            handleSuccess();
        } catch (error) {
            recordSubmissionDiagnostics(error);
            showSubmissionError();
        }
    });


    /*
     * ---------------------------------------------------------
     * REAL-TIME ERROR CLEANUP
     * ---------------------------------------------------------
     */

    nameInput.addEventListener("input", () => {
        if (
            nameInput.closest(".contact-form__field")
                ?.matches(".is-error, .is-valid")
        ) {
            validateName();
        }
    });


    emailInput.addEventListener("input", () => {
        if (
            emailInput.closest(".contact-form__field")
                ?.matches(".is-error, .is-valid")
        ) {
            validateEmail();
        }
    });


    projectTypeInput.addEventListener("change", () => {
        if (
            projectTypeInput.closest(".contact-form__field")
                ?.matches(".is-error, .is-valid")
        ) {
            validateProjectType();
        }
    });


    messageInput.addEventListener("input", () => {
        if (
            messageInput.closest(".contact-form__field")
                ?.matches(".is-error, .is-valid")
        ) {
            validateMessage();
        }
    });


    /*
     * ---------------------------------------------------------
     * CLEAR STATUS MESSAGE WHEN USER STARTS AGAIN
     * ---------------------------------------------------------
     */

    form.addEventListener("input", () => {
        if (
            statusMessage &&
            !statusMessage.hidden
        ) {
            clearStatus();
        }
    });


    /*
     * ---------------------------------------------------------
     * INITIAL ACCESSIBILITY STATE
     * ---------------------------------------------------------
     */

    validatedInputs.forEach((input) => {
        input.setAttribute("aria-invalid", "false");
    });

    submitButton.setAttribute(
        "aria-busy",
        "false"
    );

    form.noValidate = true;
});
