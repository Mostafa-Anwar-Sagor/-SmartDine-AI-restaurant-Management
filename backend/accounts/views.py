"""Accounts views."""

import os
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.conf import settings
from .serializers import UserSerializer, RegisterSerializer, CustomTokenObtainPairSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            'user': UserSerializer(user).data,
            'message': 'Account created successfully!'
        }, status=status.HTTP_201_CREATED)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user


class UserStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        from orders.models import Order
        orders = Order.objects.filter(user=user)
        return Response({
            'total_orders': orders.count(),
            'total_spent': sum(o.total_amount for o in orders),
            'favorite_items': [],
        })


class GoogleLoginView(APIView):
    """Verify Google ID token and login/register user."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        credential = request.data.get('credential', '')
        if not credential:
            return Response(
                {'error': 'Google credential is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verify the Google ID token
        try:
            from google.oauth2 import id_token
            from google.auth.transport import requests as google_requests

            google_client_id = getattr(settings, 'GOOGLE_CLIENT_ID', '')
            if not google_client_id:
                return Response(
                    {'error': 'Google OAuth is not configured on the server. Please add GOOGLE_CLIENT_ID to settings.'},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE
                )

            # Verify token with Google
            idinfo = id_token.verify_oauth2_token(
                credential,
                google_requests.Request(),
                google_client_id
            )

            email = idinfo.get('email', '')
            first_name = idinfo.get('given_name', '')
            last_name = idinfo.get('family_name', '')
            google_id = idinfo.get('sub', '')

            if not email:
                return Response(
                    {'error': 'Could not retrieve email from Google'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Find existing user or create new one
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    'username': email.split('@')[0],
                    'first_name': first_name,
                    'last_name': last_name,
                    'is_active': True,
                }
            )

            # Handle username collision
            if created:
                base_username = email.split('@')[0]
                username = base_username
                counter = 1
                while User.objects.filter(username=username).exclude(pk=user.pk).exists():
                    username = f"{base_username}{counter}"
                    counter += 1
                user.username = username
                user.set_unusable_password()
                user.save()

            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            refresh['username'] = user.username
            refresh['role'] = getattr(user, 'role', 'customer')
            refresh['first_name'] = user.first_name
            refresh['email'] = user.email

            return Response({
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': UserSerializer(user).data,
                'created': created,
                'message': 'Account created via Google!' if created else 'Logged in with Google!',
            })

        except ValueError as e:
            return Response(
                {'error': f'Invalid Google token: {str(e)}'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        except Exception as e:
            return Response(
                {'error': f'Google authentication failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
