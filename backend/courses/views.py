from rest_framework import generics, status, permissions, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend

from .models import (
    Category, Course, Lesson, Quiz, Question, Answer,
    Enrollment, LessonProgress, QuizAttempt
)
from .serializers import (
    CategorySerializer, CourseListSerializer, CourseDetailSerializer,
    LessonSerializer, QuizSerializer, QuizWriteSerializer,
    EnrollmentSerializer, LessonProgressSerializer, QuizAttemptSerializer
)
from .permissions import IsTeacherOrAdmin, IsOwnerOrAdmin


# ─── Categories ───────────────────────────────────────────────────────────────

class CategoryListCreateView(generics.ListCreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsTeacherOrAdmin()]


# ─── Courses ──────────────────────────────────────────────────────────────────

class CourseListCreateView(generics.ListCreateAPIView):
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'level', 'is_published']
    search_fields = ['title', 'description', 'teacher__first_name']
    ordering_fields = ['created_at', 'title', 'enrolled_count']

    def get_serializer_class(self):
        return CourseListSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.role == 'teacher':
            return Course.objects.filter(teacher=user)
        return Course.objects.filter(is_published=True)

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsTeacherOrAdmin()]

    def perform_create(self, serializer):
        serializer.save(teacher=self.request.user)


class CourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Course.objects.all()

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return CourseDetailSerializer
        return CourseListSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsTeacherOrAdmin(), IsOwnerOrAdmin()]


# ─── Lessons ──────────────────────────────────────────────────────────────────

class LessonListCreateView(generics.ListCreateAPIView):
    serializer_class = LessonSerializer

    def get_queryset(self):
        return Lesson.objects.filter(course_id=self.kwargs['course_pk'])

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsTeacherOrAdmin()]

    def perform_create(self, serializer):
        course = get_object_or_404(Course, pk=self.kwargs['course_pk'])
        serializer.save(course=course)


class LessonDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = LessonSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Lesson.objects.filter(course_id=self.kwargs['course_pk'])


# ─── Quizzes ──────────────────────────────────────────────────────────────────

class QuizListCreateView(generics.ListCreateAPIView):
    def get_queryset(self):
        return Quiz.objects.filter(course_id=self.kwargs['course_pk'])

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return QuizWriteSerializer
        return QuizSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsTeacherOrAdmin()]

    def perform_create(self, serializer):
        course = get_object_or_404(Course, pk=self.kwargs['course_pk'])
        serializer.save(course=course)


class QuizDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = QuizSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Quiz.objects.filter(course_id=self.kwargs['course_pk'])


# ─── Enrollments ──────────────────────────────────────────────────────────────

class EnrollView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, course_pk):
        course = get_object_or_404(Course, pk=course_pk, is_published=True)
        if request.user.role != 'student':
            return Response({'detail': 'Seuls les étudiants peuvent s\'inscrire.'}, status=400)
        enrollment, created = Enrollment.objects.get_or_create(
            student=request.user, course=course
        )
        if not created:
            return Response({'detail': 'Déjà inscrit à ce cours.'}, status=400)
        return Response(EnrollmentSerializer(enrollment, context={'request': request}).data, status=201)

    def delete(self, request, course_pk):
        enrollment = get_object_or_404(Enrollment, student=request.user, course_id=course_pk)
        enrollment.delete()
        return Response(status=204)


class MyEnrollmentsView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(student=self.request.user).select_related('course')


class CourseEnrollmentsView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated, IsTeacherOrAdmin]

    def get_queryset(self):
        return Enrollment.objects.filter(course_id=self.kwargs['course_pk'])


# ─── Progress ─────────────────────────────────────────────────────────────────

class LessonProgressView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, lesson_pk):
        lesson = get_object_or_404(Lesson, pk=lesson_pk)
        progress, created = LessonProgress.objects.get_or_create(
            student=request.user, lesson=lesson,
            defaults={'completed': True, 'completed_at': timezone.now()}
        )
        if not created and not progress.completed:
            progress.completed = True
            progress.completed_at = timezone.now()
            progress.save()

        # Update enrollment progress
        enrollment = Enrollment.objects.filter(student=request.user, course=lesson.course).first()
        if enrollment:
            from django.db.models import Sum

            done_lessons_weight = LessonProgress.objects.filter(
                student=request.user, lesson__course=lesson.course, completed=True
            ).aggregate(total=Sum('lesson__weight'))['total'] or 0

            done_quizzes_weight = QuizAttempt.objects.filter(
                student=request.user, quiz__course=lesson.course, passed=True
            ).aggregate(total=Sum('quiz__weight'))['total'] or 0

        enrollment.progress = min(done_lessons_weight + done_quizzes_weight, 100)
        enrollment.completed = enrollment.progress >= 100
        enrollment.save()

        return Response({'completed': True, 'progress': enrollment.progress if enrollment else 0})


# ─── Quiz Attempts ────────────────────────────────────────────────────────────

class QuizAttemptView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, quiz_pk):
        quiz = get_object_or_404(Quiz, pk=quiz_pk)
        answers_data = request.data.get('answers', {})  # {question_id: answer_id}

        total = quiz.questions.count()
        correct = 0
        results = {}

        for question in quiz.questions.prefetch_related('answers'):
            selected_id = answers_data.get(str(question.id))
            correct_answer = question.answers.filter(is_correct=True).first()
            is_correct = str(getattr(correct_answer, 'id', None)) == str(selected_id)
            if is_correct:
                correct += 1
            results[str(question.id)] = {
                'selected': selected_id,
                'correct_answer': correct_answer.id if correct_answer else None,
                'is_correct': is_correct,
            }

        score = (correct / total * 100) if total else 0
        passed = score >= quiz.passing_score

        attempt, created = QuizAttempt.objects.update_or_create(
            student=request.user, quiz=quiz,
            defaults={
                'score': round(score, 2),
                'passed': passed,
                'answers_data': results
            }
        )

        if not passed:
            attempt.delete()
        else:
            # Update enrollment progress after passing quiz
            from django.db.models import Sum
            enrollment = Enrollment.objects.filter(
                student=request.user, course=quiz.course
            ).first()
            if enrollment:
                done_lessons_weight = LessonProgress.objects.filter(
                    student=request.user, lesson__course=quiz.course, completed=True
                ).aggregate(total=Sum('lesson__weight'))['total'] or 0

                done_quizzes_weight = QuizAttempt.objects.filter(
                    student=request.user, quiz__course=quiz.course, passed=True
                ).aggregate(total=Sum('quiz__weight'))['total'] or 0

                enrollment.progress = min(done_lessons_weight + done_quizzes_weight, 100)
                enrollment.completed = enrollment.progress >= 100
                enrollment.save()
        return Response({
            'score': attempt.score,
            'passed': attempt.passed,
            'correct': correct,
            'total': total,
            'results': results,
        })

    def get(self, request, quiz_pk):
        attempts = QuizAttempt.objects.filter(student=request.user, quiz_id=quiz_pk)
        return Response(QuizAttemptSerializer(attempts, many=True).data)


class TeacherQuizResultsView(generics.ListAPIView):
    serializer_class = QuizAttemptSerializer
    permission_classes = [permissions.IsAuthenticated, IsTeacherOrAdmin]

    def get_queryset(self):
        return QuizAttempt.objects.filter(quiz_id=self.kwargs['quiz_pk'])
