from rest_framework import serializers
from .models import (
    Category, Course, Lesson, Quiz, Question, Answer,
    Enrollment, LessonProgress, QuizAttempt
)
from users.serializers import UserSerializer


class CategorySerializer(serializers.ModelSerializer):
    courses_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'icon', 'courses_count']

    def get_courses_count(self, obj):
        return obj.courses.filter(is_published=True).count()


class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ['id', 'text', 'is_correct']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        if request and hasattr(request.user, 'role') and request.user.role == 'student':
            data.pop('is_correct', None)
        return data


class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'order', 'answers']


class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    questions_count = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = ['id', 'course', 'title', 'description', 'passing_score',
                  'weight', 'questions_count', 'questions', 'created_at']
        read_only_fields = ['course', 'created_at']

    def get_questions_count(self, obj):
        return obj.questions.count()


class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ['id', 'course', 'title', 'content', 'pdf_file',
                  'video_url', 'order', 'duration_minutes', 'weight', 'created_at']
        read_only_fields = ['course', 'created_at']


class CourseListSerializer(serializers.ModelSerializer):
    teacher = UserSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source='category', write_only=True, allow_null=True
    )
    enrolled_count = serializers.ReadOnlyField()
    lessons_count = serializers.ReadOnlyField()
    is_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'description', 'teacher', 'category', 'category_id',
            'thumbnail', 'level', 'is_published', 'enrolled_count',
            'lessons_count', 'is_enrolled', 'created_at', 'updated_at'
        ]
        read_only_fields = ['teacher', 'created_at', 'updated_at']

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.enrollments.filter(student=request.user).exists()
        return False


class CourseDetailSerializer(CourseListSerializer):
    lessons = LessonSerializer(many=True, read_only=True)
    quizzes = QuizSerializer(many=True, read_only=True)

    class Meta(CourseListSerializer.Meta):
        fields = CourseListSerializer.Meta.fields + ['lessons', 'quizzes']


class EnrollmentSerializer(serializers.ModelSerializer):
    course = CourseListSerializer(read_only=True)
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = ['id', 'student', 'student_name', 'course', 'enrolled_at', 'completed', 'progress']
        read_only_fields = ['student', 'enrolled_at']

    def get_student_name(self, obj):
        return obj.student.get_full_name() or obj.student.username


class LessonProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = LessonProgress
        fields = ['id', 'lesson', 'completed', 'completed_at']
        read_only_fields = ['student', 'completed_at']


class QuizAttemptSerializer(serializers.ModelSerializer):
    quiz_title = serializers.SerializerMethodField()

    class Meta:
        model = QuizAttempt
        fields = ['id', 'student', 'quiz', 'quiz_title', 'score', 'passed', 'attempted_at', 'answers_data']
        read_only_fields = ['student', 'score', 'passed', 'attempted_at']

    def get_quiz_title(self, obj):
        return obj.quiz.title


class AnswerWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ['text', 'is_correct']


class QuestionWriteSerializer(serializers.ModelSerializer):
    answers = AnswerWriteSerializer(many=True)

    class Meta:
        model = Question
        fields = ['text', 'order', 'answers']

    def create(self, validated_data):
        answers_data = validated_data.pop('answers')
        question = Question.objects.create(**validated_data)
        for ans in answers_data:
            Answer.objects.create(question=question, **ans)
        return question


class QuizWriteSerializer(serializers.ModelSerializer):
    questions = QuestionWriteSerializer(many=True, required=False)

    class Meta:
        model = Quiz
        fields = ['course', 'title', 'description', 'passing_score', 'weight', 'questions']
        read_only_fields = ['course']

    def create(self, validated_data):
        questions_data = validated_data.pop('questions', [])
        quiz = Quiz.objects.create(**validated_data)
        for q in questions_data:
            answers_data = q.pop('answers')
            question = Question.objects.create(quiz=quiz, **q)
            for ans in answers_data:
                Answer.objects.create(question=question, **ans)
        return quiz