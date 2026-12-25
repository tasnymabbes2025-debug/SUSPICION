/*
 * glfw_static_shim.c - Pont de liaison statique GLFW3 pour MSYS2 UCRT64 (Windows)
 *
 * libraylib.a sous MSYS2 UCRT64 est compile avec GLFW_DLL (__declspec(dllimport)),
 * ce qui genere des references indirectes __imp_glfw*. Ce fichier fournit ces
 * pointeurs vers les symboles de libglfw3.a afin d'eliminer toute dependance
 * dynamique envers libraylib.dll et glfw3.dll.
 */
#ifdef _WIN32

#define SHIM(fn)              \
    extern void fn(void);     \
    void *__imp_##fn = (void *)&fn

SHIM(glfwCreateStandardCursor);
SHIM(glfwCreateWindow);
SHIM(glfwDefaultWindowHints);
SHIM(glfwDestroyWindow);
SHIM(glfwFocusWindow);
SHIM(glfwGetClipboardString);
SHIM(glfwGetError);
SHIM(glfwGetFramebufferSize);
SHIM(glfwGetGamepadState);
SHIM(glfwGetJoystickName);
SHIM(glfwGetKeyName);
SHIM(glfwGetKeyScancode);
SHIM(glfwGetMonitorName);
SHIM(glfwGetMonitorPhysicalSize);
SHIM(glfwGetMonitorPos);
SHIM(glfwGetMonitors);
SHIM(glfwGetMonitorWorkarea);
SHIM(glfwGetPlatform);
SHIM(glfwGetPrimaryMonitor);
SHIM(glfwGetProcAddress);
SHIM(glfwGetTime);
SHIM(glfwGetVideoMode);
SHIM(glfwGetWin32Window);
SHIM(glfwGetWindowAttrib);
SHIM(glfwGetWindowContentScale);
SHIM(glfwGetWindowMonitor);
SHIM(glfwGetWindowPos);
SHIM(glfwHideWindow);
SHIM(glfwIconifyWindow);
SHIM(glfwInit);
SHIM(glfwInitAllocator);
SHIM(glfwJoystickPresent);
SHIM(glfwMakeContextCurrent);
SHIM(glfwMaximizeWindow);
SHIM(glfwPollEvents);
SHIM(glfwRawMouseMotionSupported);
SHIM(glfwRestoreWindow);
SHIM(glfwSetCharCallback);
SHIM(glfwSetClipboardString);
SHIM(glfwSetCursor);
SHIM(glfwSetCursorEnterCallback);
SHIM(glfwSetCursorPos);
SHIM(glfwSetCursorPosCallback);
SHIM(glfwSetDropCallback);
SHIM(glfwSetErrorCallback);
SHIM(glfwSetFramebufferSizeCallback);
SHIM(glfwSetInputMode);
SHIM(glfwSetJoystickCallback);
SHIM(glfwSetKeyCallback);
SHIM(glfwSetMouseButtonCallback);
SHIM(glfwSetScrollCallback);
SHIM(glfwSetWindowAttrib);
SHIM(glfwSetWindowContentScaleCallback);
SHIM(glfwSetWindowFocusCallback);
SHIM(glfwSetWindowIcon);
SHIM(glfwSetWindowIconifyCallback);
SHIM(glfwSetWindowMaximizeCallback);
SHIM(glfwSetWindowMonitor);
SHIM(glfwSetWindowOpacity);
SHIM(glfwSetWindowPos);
SHIM(glfwSetWindowPosCallback);
SHIM(glfwSetWindowShouldClose);
SHIM(glfwSetWindowSize);
SHIM(glfwSetWindowSizeCallback);
SHIM(glfwSetWindowSizeLimits);
SHIM(glfwSetWindowTitle);
SHIM(glfwShowWindow);
SHIM(glfwSwapBuffers);
SHIM(glfwSwapInterval);
SHIM(glfwTerminate);
SHIM(glfwUpdateGamepadMappings);
SHIM(glfwWaitEvents);
SHIM(glfwWindowHint);
SHIM(glfwWindowShouldClose);

#undef SHIM

#endif /* _WIN32 */
