import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { testApiConnection, testCourseOperations } from '../../utils/apiTest';
import {
  PencilIcon,
  TrashIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../Common/LoadingSpinner';
import { formatDate } from '../../utils/dateUtils';

const InstructorCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const categories = [
    'Computer Science', 'Mathematics', 'Physics', 'Chemistry',
    'Biology', 'English', 'History', 'Arts', 'Business', 'Other'
  ];

  const levels = ['Beginner', 'Intermediate', 'Advanced'];

  useEffect(() => {
    fetchInstructorCourses();
    // Test API connection on component mount
    testApiConnection().then(result => {
      console.log('API Test Result:', result);
    });
  }, []);

  const fetchInstructorCourses = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/courses/instructor/${user._id}`);
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching instructor courses:', error);
      toast.error('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (course) => {
    setSelectedCourse(course);
    setEditFormData({
      title: course.title,
      description: course.description,
      credits: course.credits,
      maxStudents: course.maxStudents,
      fees: course.fees,
      category: course.category,
      level: course.level,
      prerequisites: course.prerequisites.join(', '),
    });
    setShowEditModal(true);
  };

  const handleDeleteClick = (course) => {
    setSelectedCourse(course);
    setShowDeleteModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const updateData = {
        ...editFormData,
        prerequisites: editFormData.prerequisites
          .split(',')
          .map(p => p.trim())
          .filter(p => p)
      };

      await axios.put(`/api/courses/${selectedCourse._id}`, updateData);
      toast.success('Course updated successfully');
      setShowEditModal(false);
      fetchInstructorCourses();
    } catch (error) {
      console.error('Error updating course:', error);
      toast.error(error.response?.data?.message || 'Failed to update course');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      setSubmitting(true);
      console.log('Attempting to delete course:', selectedCourse._id);
      console.log('Delete URL:', `/api/courses/${selectedCourse._id}`);
      
      // Test the operation before attempting
      await testCourseOperations(selectedCourse._id);
      
      const response = await axios.delete(`/api/courses/${selectedCourse._id}`);
      console.log('Delete response:', response.data);
      toast.success('Course deleted successfully');
      setShowDeleteModal(false);
      fetchInstructorCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      
      if (error.response?.status === 404) {
        toast.error('Route not found - please check server configuration');
      } else {
        toast.error(error.response?.data?.message || 'Failed to delete course');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>
        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
          {courses.length} courses
        </span>
      </div>

      {/* Courses Grid */}
      {courses.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <p className="text-gray-500 text-lg mb-4">No courses yet</p>
          <p className="text-gray-400 text-sm mb-6">Start creating courses to manage them here</p>
          <a
            href="/create-course"
            className="inline-flex items-center btn btn-primary"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Create Your First Course
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course._id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Course Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 h-32 flex items-end p-4">
                <div className="flex-1">
                  <h3 className="text-white font-bold text-lg mb-1 line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-blue-100 text-sm">{course.courseCode}</p>
                </div>
              </div>

              {/* Course Content */}
              <div className="p-4 space-y-3">
                {/* Status */}
                <div className="flex items-center text-sm">
                  {course.isApproved ? (
                    <>
                      <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
                      <span className="text-green-700 font-medium">Approved</span>
                    </>
                  ) : (
                    <>
                      <ExclamationCircleIcon className="h-5 w-5 text-yellow-600 mr-2" />
                      <span className="text-yellow-700 font-medium">Pending Approval</span>
                    </>
                  )}
                </div>

                {/* Course Info Grid */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs">Category</p>
                    <p className="font-medium text-gray-900">{course.category}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Level</p>
                    <p className="font-medium text-gray-900">{course.level}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Credits</p>
                    <p className="font-medium text-gray-900">{course.credits}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Fee</p>
                    <p className="font-medium text-gray-900">${course.fees}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Max Students</p>
                    <p className="font-medium text-gray-900">{course.maxStudents}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Enrolled</p>
                    <p className="font-medium text-gray-900">{course.currentEnrollment}</p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-600 line-clamp-2">
                  {course.description}
                </p>

                {/* Created Date */}
                <p className="text-xs text-gray-400">
                  Created {formatDate(course.createdAt)}
                </p>
              </div>

              {/* Actions */}
              <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex gap-2">
                <button
                  onClick={() => handleEditClick(course)}
                  className="flex-1 flex items-center justify-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                  title="Edit course"
                >
                  <PencilIcon className="h-4 w-4 mr-2" />
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteClick(course)}
                  className="flex-1 flex items-center justify-center px-3 py-2 border border-red-300 rounded-md shadow-sm text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 transition-colors"
                  title="Delete course"
                >
                  <TrashIcon className="h-4 w-4 mr-2" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedCourse && (
        <EditCourseModal
          course={selectedCourse}
          formData={editFormData}
          setFormData={setEditFormData}
          categories={categories}
          levels={levels}
          onSubmit={handleEditSubmit}
          onClose={() => setShowEditModal(false)}
          submitting={submitting}
        />
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedCourse && (
        <DeleteConfirmModal
          course={selectedCourse}
          onConfirm={handleDeleteConfirm}
          onClose={() => setShowDeleteModal(false)}
          submitting={submitting}
        />
      )}
    </div>
  );
};

// Edit Course Modal
const EditCourseModal = ({
  course,
  formData,
  setFormData,
  categories,
  levels,
  onSubmit,
  onClose,
  submitting
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h3 className="text-lg font-semibold text-gray-900">Edit Course</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={submitting}
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Course Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="input w-full"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input w-full h-24"
              required
            />
          </div>

          {/* Category and Level */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input w-full"
                required
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Level
              </label>
              <select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                className="input w-full"
                required
              >
                <option value="">Select level</option>
                {levels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Credits and Max Students */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Credits
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.credits}
                onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) })}
                className="input w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Students
              </label>
              <input
                type="number"
                min="1"
                value={formData.maxStudents}
                onChange={(e) => setFormData({ ...formData, maxStudents: parseInt(e.target.value) })}
                className="input w-full"
                required
              />
            </div>
          </div>

          {/* Fees and Prerequisites */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Course Fee ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.fees}
                onChange={(e) => setFormData({ ...formData, fees: parseFloat(e.target.value) })}
                className="input w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prerequisites (comma-separated)
              </label>
              <input
                type="text"
                value={formData.prerequisites}
                onChange={(e) => setFormData({ ...formData, prerequisites: e.target.value })}
                className="input w-full"
                placeholder="e.g., Math 101, Physics 101"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex gap-3 pt-6 border-t border-gray-200 sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              disabled={submitting}
            >
              {submitting ? 'Updating...' : 'Update Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Delete Confirmation Modal
const DeleteConfirmModal = ({ course, onConfirm, onClose, submitting }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="bg-red-50 p-6 border-b border-red-200">
          <div className="flex items-center gap-3">
            <TrashIcon className="h-6 w-6 text-red-600" />
            <h3 className="text-lg font-semibold text-red-900">Delete Course</h3>
          </div>
        </div>

        <div className="p-6">
          <p className="text-gray-700 mb-4">
            Are you sure you want to delete the course{' '}
            <strong className="text-gray-900">"{course.title}"</strong>?
          </p>
          {course.currentEnrollment > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-yellow-800">
                <strong>Warning:</strong> This course has {course.currentEnrollment} active enrollment(s).
                Deleting will not affect student enrollments.
              </p>
            </div>
          )}
          <p className="text-sm text-gray-500">
            This action will deactivate the course and prevent new enrollments.
          </p>
        </div>

        <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
            disabled={submitting}
          >
            {submitting ? 'Deleting...' : 'Delete Course'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstructorCourses;
