// Test file to debug API connection issues
import axios from 'axios';

// Test the API connection
export const testApiConnection = async () => {
  console.log('Testing API connection...');
  
  try {
    // Test health endpoint
    const healthResponse = await axios.get('/api/health');
    console.log('Health check:', healthResponse.data);
    
    // Test courses endpoint
    const coursesResponse = await axios.get('/api/courses');
    console.log('Courses count:', coursesResponse.data.courses?.length || 0);
    
    return { success: true, health: healthResponse.data, courses: coursesResponse.data };
  } catch (error) {
    console.error('API connection test failed:', error);
    console.error('Error details:', error.response?.data);
    console.error('Error status:', error.response?.status);
    return { success: false, error: error.message };
  }
};

// Test specific course operations
export const testCourseOperations = async (courseId) => {
  console.log('Testing course operations with ID:', courseId);
  
  try {
    // Test GET single course
    const getResponse = await axios.get(`/api/courses/${courseId}`);
    console.log('GET course successful:', getResponse.data.title);
    
    // Test DELETE (will fail without proper auth, but should not give 404)
    try {
      const deleteResponse = await axios.delete(`/api/courses/${courseId}`);
      console.log('DELETE successful:', deleteResponse.data);
    } catch (deleteError) {
      console.log('DELETE error (expected without auth):', deleteError.response?.status);
      // If we get 404, that means the route doesn't exist
      if (deleteError.response?.status === 404) {
        console.error('CRITICAL: DELETE route not found!');
      }
    }
    
    return { success: true };
  } catch (error) {
    console.error('Course operations test failed:', error);
    return { success: false, error: error.message };
  }
};
