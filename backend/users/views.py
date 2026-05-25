from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from .models import User
from .serializers import (
    CustomTokenObtainPairSerializer, RegisterSerializer,
    UserSerializer, UserProfileSerializer
)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_admin:
            return User.objects.all()
        elif user.is_teacher:
            return User.objects.filter(role='student')
        return User.objects.none()


class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        from courses.models import Course, Enrollment, Lesson, Quiz

        if user.is_admin:
            data = {
                'total_users': User.objects.count(),
                'total_teachers': User.objects.filter(role='teacher').count(),
                'total_students': User.objects.filter(role='student').count(),
                'total_courses': Course.objects.count(),
                'total_enrollments': Enrollment.objects.count(),
            }
        elif user.is_teacher:
            my_courses = Course.objects.filter(teacher=user)
            data = {
                'my_courses': my_courses.count(),
                'total_students': Enrollment.objects.filter(course__in=my_courses).values('student').distinct().count(),
                'total_lessons': Lesson.objects.filter(course__in=my_courses).count(),
                'total_quizzes': Quiz.objects.filter(course__in=my_courses).count(),
            }
        else:
            enrollments = Enrollment.objects.filter(student=user)
            from courses.models import QuizAttempt
            data = {
                'enrolled_courses': enrollments.count(),
                'completed_courses': enrollments.filter(completed=True).count(),
                'quiz_attempts': QuizAttempt.objects.filter(student=user).count(),
                'avg_score': QuizAttempt.objects.filter(student=user).aggregate(
                    avg=__import__('django.db.models', fromlist=['Avg']).Avg('score')
                )['avg'] or 0,
            }

        return Response(data)
