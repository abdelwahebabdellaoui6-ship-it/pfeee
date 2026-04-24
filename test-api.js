const axios = require('axios');

// Test the DELETE route
async function testDeleteCourse() {
  try {
    console.log('Testing DELETE course route...');
    
    // First get a list of courses to find a valid ID
    const coursesResponse = await axios.get('http://localhost:5000/api/courses');
    console.log('Available courses:', coursesResponse.data.courses?.length || 0);
    
    if (coursesResponse.data.courses && coursesResponse.data.courses.length > 0) {
      const courseId = coursesResponse.data.courses[0]._id;
      console.log('Testing with course ID:', courseId);
      
      // Test DELETE (this will fail without auth, but should show the route exists)
      try {
        const deleteResponse = await axios.delete(`http://localhost:5000/api/courses/${courseId}`);
        console.log('DELETE response:', deleteResponse.status, deleteResponse.data);
      } catch (error) {
        console.log('DELETE error (expected without auth):', error.response?.status, error.response?.data);
      }
    } else {
      console.log('No courses found to test with');
    }
    
  } catch (error) {
    console.error('Test failed:', error.message);
    if (error.response) {
      console.log('Response status:', error.response.status);
      console.log('Response data:', error.response.data);
    }
  }
}

testDeleteCourse();
