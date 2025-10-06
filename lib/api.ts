// /lib/api.ts
import { 
    Patient, Appointment, User, Task, EducationalArticle, 
    RolePermissions, UserRole
} from '../types';

// In a real application, this would come from an environment variable.
const API_BASE_URL = '/api'; // Assuming a proxy is set up or it's on the same domain.

/**
 * A helper function to handle fetch requests and responses.
 * @param endpoint The API endpoint to call (e.g., '/patients').
 * @param options The options for the fetch call (method, headers, body).
 * @returns The JSON response from the API.
 * @throws An error if the network response is not ok.
 */
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const defaultHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };

    const config: RequestInit = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (!response.ok) {
        let errorMessage = `API request to ${endpoint} failed with status ${response.status}`;
        try {
            // Clone the response to be able to read it twice
            const responseClone = response.clone();
            const errorBody = await responseClone.json();
            errorMessage = errorBody.message || JSON.stringify(errorBody);
        } catch (e) {
            // If response is not JSON, it could be a PHP error page (HTML) or plain text.
            const textBody = await response.text();
            // This provides a much more useful debug message.
            errorMessage = `Failed to parse error response as JSON. Status: ${response.status}. Response body: ${textBody.substring(0, 500)}...`;
        }
        throw new Error(errorMessage);
    }

    if (response.status === 204) { // No Content
        return undefined as T;
    }
    
    // Also handle cases where a 2xx response is not valid JSON
    const responseClone = response.clone();
    try {
        return await response.json();
    } catch (e) {
        const textBody = await responseClone.text();
        console.error("API success response was not valid JSON.", { endpoint, body: textBody });
        throw new Error(`The server returned a success status but the response was not valid JSON. Response body: ${textBody.substring(0, 500)}...`);
    }
}

export const api = {
    /**
     * Fetches all the necessary initial data for the application from a single bootstrap endpoint.
     */
    fetchAllData: async () => {
        return apiFetch<any>('/bootstrap.php');
    },
  
    // Patient CUD
    createPatient: (patientData: Omit<Patient, 'id'>) => {
        return apiFetch<Patient>('/patients.php', {
            method: 'POST',
            body: JSON.stringify(patientData),
        });
    },
    updatePatient: (updatedPatient: Patient) => {
        return apiFetch<Patient>(`/patients.php?id=${updatedPatient.id}`, {
            method: 'PUT',
            body: JSON.stringify(updatedPatient),
        });
    },
  
    // Appointment CUD
    createAppointment: (appointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'>) => {
        return apiFetch<Appointment>('/appointments.php', {
            method: 'POST',
            body: JSON.stringify(appointmentData),
        });
    },
    updateAppointment: (updatedAppointment: Appointment) => {
        return apiFetch<Appointment>(`/appointments.php?id=${updatedAppointment.id}`, {
            method: 'PUT',
            body: JSON.stringify(updatedAppointment),
        });
    },
    updateAppointmentStatus: (id: string, status: Appointment['status'], reason?: string) => {
        return apiFetch<Appointment>(`/appointments.php?action=update_status&id=${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status, cancellationReason: reason }),
        });
    },

    // User CUD
    createUser: (userData: Omit<User, 'id'> & { password?: string }) => {
        return apiFetch<User>('/users.php', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    },
    updateUser: (updatedUser: User) => {
        return apiFetch<User>(`/users.php?id=${updatedUser.id}`, {
            method: 'PUT',
            body: JSON.stringify(updatedUser),
        });
    },
    deleteUser: (userId: string) => {
        return apiFetch<void>(`/users.php?id=${userId}`, {
            method: 'DELETE',
        });
    },
    resetUserPassword: (userId: string) => {
        return apiFetch<{ success: true }>(`/users.php?action=reset_password`, {
            method: 'POST',
            body: JSON.stringify({ userId }),
        });
    },

    // Task CUD
    createTask: (taskData: { text: string; role: UserRole.PRACTITIONER | UserRole.RECEPTIONIST; }) => {
        return apiFetch<Task>('/tasks.php', {
            method: 'POST',
            body: JSON.stringify(taskData),
        });
    },
    toggleTask: (taskId: string) => {
        return apiFetch<Task>(`/tasks.php?action=toggle&id=${taskId}`, {
            method: 'PATCH',
        });
    },
    reorderTasks: (taskIds: string[]) => {
        return apiFetch<Task[]>('/tasks.php?action=reorder', {
            method: 'PUT',
            body: JSON.stringify({ taskIds }),
        });
    },

    // Article CUD
    createArticle: (articleData: Omit<EducationalArticle, 'id'>) => {
        return apiFetch<EducationalArticle>('/articles.php', {
            method: 'POST',
            body: JSON.stringify(articleData),
        });
    },
  
    // Settings
    updateSettings: (newSettings: { [key: string]: any }) => {
        return apiFetch<{ success: true }>('/settings.php', {
            method: 'PUT',
            body: JSON.stringify(newSettings),
        });
    }
};