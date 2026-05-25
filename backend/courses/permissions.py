from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsTeacherOrAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['teacher', 'admin']


class IsOwnerOrAdmin(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        if request.user.role == 'admin':
            return True
        if hasattr(obj, 'teacher'):
            return obj.teacher == request.user
        if hasattr(obj, 'course'):
            return obj.course.teacher == request.user
        return False


class IsEnrolledOrTeacher(BasePermission):
    def has_object_permission(self, request, view, obj):
        user = request.user
        if user.role in ['teacher', 'admin']:
            return True
        course = obj if hasattr(obj, 'enrollments') else getattr(obj, 'course', None)
        if course:
            return course.enrollments.filter(student=user).exists()
        return False
