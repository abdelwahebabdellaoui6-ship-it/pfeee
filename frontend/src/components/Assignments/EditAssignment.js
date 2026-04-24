import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { PlusIcon, TrashIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const EditAssignment = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    type: 'homework',
    totalPoints: 100,
    dueDate: '',
    isPublished: false,
    allowLateSubmission: true,
    latePenalty: 10,
    instructions: ''
  });

  useEffect(() => {
    fetchAssignment();
    fetchInstructorCourses();
  }, [id]);

  const fetchAssignment = async () => {
    try {
      const response = await axios.get(`/api/assignments/${id}`);
      const assignment = response.data;
      
      // Check if user is the instructor
      if (assignment.instructor._id !== user._id) {
        toast.error('You are not authorized to edit this assignment');
        navigate('/assignments');
        return;
      }

      setFormData({
        title: assignment.title,
        description: assignment.description,
        courseId: assignment.course._id,
        type: assignment.type,
        totalPoints: assignment.totalPoints,
        dueDate: assignment.dueDate ? new Date(assignment.dueDate).toISOString().slice(0, 16) : '',
        isPublished: assignment.isPublished,
        allowLateSubmission: assignment.allowLateSubmission,
        latePenalty: assignment.latePenalty,
        instructions: assignment.instructions || ''
      });
    } catch (error) {
      console.error('Error fetching assignment:', error);
      toast.error('Failed to fetch assignment');
      navigate('/assignments');
    } finally {
      setLoading(false);
    }
  };

  const fetchInstructorCourses = async () => {
    try {
      const response = await axios.get(`/api/courses/instructor/${user._id}`);
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'dueDate') {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : 
                 type === 'number' ? parseInt(value) || 0 : value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    // Validate due date
    if (!formData.dueDate) {
      toast.error('Please select a due date');
      setSubmitting(false);
      return;
    }

    const dueDate = new Date(formData.dueDate);
    if (isNaN(dueDate.getTime()) || dueDate <= new Date()) {
      toast.error('Please select a valid future date for the due date');
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        dueDate: dueDate.toISOString()
      };

      const response = await axios.put(`/api/assignments/${id}`, payload);
      toast.success('Assignment updated successfully!');
      navigate(`/assignments/${id}`);
    } catch (error) {
      console.error('Error updating assignment:', error);
      toast.error(error.response?.data?.message || 'Failed to update assignment');
    } finally {
      setSubmitting(false);
    }
  };

  // Get minimum datetime (current time + 1 hour)
  const getMinDateTime = () => {
    const minTime = new Date();
    minTime.setHours(minTime.getHours() + 1);
    return minTime.toISOString().slice(0, 16);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading assignment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate(`/assignments/${id}`)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Assignment
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Edit Assignment</h1>
        <p className="mt-2 text-gray-600">
          Update assignment details and settings
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assignment Title *
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                className="input"
                placeholder="Assignment 1: Data Structures"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course *
              </label>
              <select
                name="courseId"
                required
                value={formData.courseId}
                onChange={handleChange}
                className="input"
              >
                <option value="">Select Course</option>
                {courses.map(course => (
                  <option key={course._id} value={course._id}>
                    {course.title} ({course.courseCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assignment Type *
              </label>
              <select
                name="type"
                required
                value={formData.type}
                onChange={handleChange}
                className="input"
              >
                <option value="homework">Homework</option>
                <option value="quiz">Quiz</option>
                <option value="exam">Exam</option>
                <option value="project">Project</option>
                <option value="presentation">Presentation</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Points *
              </label>
              <input
                type="number"
                name="totalPoints"
                required
                min="1"
                value={formData.totalPoints}
                onChange={handleChange}
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Due Date *
              </label>
              <input
                type="datetime-local"
                name="dueDate"
                required
                min={getMinDateTime()}
                value={formData.dueDate}
                onChange={handleChange}
                className="input"
              />
              <p className="text-xs text-gray-500 mt-1">
                Assignment must be due at least 1 hour from now
              </p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                required
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="input"
                placeholder="Describe the assignment objectives and requirements..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Instructions
              </label>
              <textarea
                name="instructions"
                rows={4}
                value={formData.instructions}
                onChange={handleChange}
                className="input"
                placeholder="Detailed instructions for completing the assignment..."
              />
            </div>
          </div>
        </div>

        {/* Assignment Settings */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment Settings</h2>
          
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={formData.isPublished}
                  onChange={handleChange}
                  className="rounded border-gray-300 text-primary-600"
                />
                <span className="ml-2 text-sm">Published</span>
              </label>
            </div>

            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="allowLateSubmission"
                  checked={formData.allowLateSubmission}
                  onChange={handleChange}
                  className="rounded border-gray-300 text-primary-600"
                />
                <span className="ml-2 text-sm">Allow Late Submissions</span>
              </label>

              {formData.allowLateSubmission && (
                <div className="flex items-center space-x-2">
                  <label className="text-sm">Penalty per day:</label>
                  <input
                    type="number"
                    name="latePenalty"
                    min="0"
                    max="100"
                    value={formData.latePenalty}
                    onChange={handleChange}
                    className="input w-20"
                  />
                  <span className="text-sm">%</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate(`/assignments/${id}`)}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary disabled:opacity-50"
          >
            {submitting ? 'Updating...' : 'Update Assignment'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditAssignment;
