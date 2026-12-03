
package com.flowpilot.backend.service;

import com.flowpilot.backend.dto.UserCreateDto;
import com.flowpilot.backend.dto.UserResponseDto;
import com.flowpilot.backend.entity.User;
import com.flowpilot.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Create user
    @Transactional
    public UserResponseDto createUser(UserCreateDto dto) {

        if (userRepository.existsByEmail(dto.email())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists"
            );
        }

        User user = new User();

        user.setFirstName(dto.firstName());
        user.setLastName(dto.lastName());
        user.setEmail(dto.email());
        user.setRole(dto.role());

        return toDto(userRepository.save(user));
    }

    // Get all users
    @Transactional(readOnly = true)
    public List<UserResponseDto> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Get user by ID
    @Transactional(readOnly = true)
    public UserResponseDto getUserById(Long id) {

        User user = findUser(id);

        return toDto(user);
    }

    // Update user
    @Transactional
    public UserResponseDto updateUser(
            Long id,
            UserCreateDto dto) {

        User user = findUser(id);

        userRepository.findByEmail(dto.email())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Email already exists"
                    );
                });

        user.setFirstName(dto.firstName());
        user.setLastName(dto.lastName());
        user.setEmail(dto.email());
        user.setRole(dto.role());

        return toDto(userRepository.save(user));
    }

    // Deactivate user
    @Transactional
    public void deactivateUser(Long id) {

        User user = findUser(id);
        user.setActive(false);

        userRepository.save(user);
    }

    // Find user
    private User findUser(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found with ID: " + id
                ));
    }

    // Convert Entity to DTO
    private UserResponseDto toDto(User user) {

        return new UserResponseDto(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole(),
                user.isActive(),
                user.getCreatedAt()
        );
    }
}
